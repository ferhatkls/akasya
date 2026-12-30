"use server";
import { orderCancelNotice, orderNotice } from "@/lib/customer-mail";
import { requireAdmin } from "@/lib/admin";
import { db, catalogTag } from "@/lib/db";
import {
  orderStages,
  cancelledStage,
  productionStages,
  actionablePayments,
  carrier,
  paymentStates,
  shippingFee,
  trackingPattern,
} from "@/lib/order";
import { revalidatePath, updateTag } from "next/cache";
import { headers } from "next/headers";

export async function advanceOrder(_: string, data: FormData) {
  await requireAdmin();
  if ((await headers()).get("origin") !== "http://localhost:3188")
    return "Yerel erişim gerekli.";
  const number = String(data.get("number") ?? "");
  const status = String(data.get("status") ?? "");
  const index = orderStages.findIndex((s) => s === status);
  if (!number || index < 0 || index === orderStages.length - 1)
    return "Bu aşamadan sonra yeni bir durum yok.";
  const trackingNumber = String(data.get("trackingNumber") ?? "").trim();
  if (index === 2 && trackingNumber && !trackingPattern.test(trackingNumber))
    return "DHL takip numarasını kontrol edin.";
  const result = await db.order.updateMany({
    where: {
      number,
      status,
      payment: { in: actionablePayments },
    },
    data: {
      status: orderStages[index + 1],
      ...(index === 2 ? { trackingNumber: trackingNumber || null } : {}),
    },
  });
  if (result.count) orderNotice(number, index + 1);
  revalidatePath("/admin", "layout");
  revalidatePath("/hesabim");
  return result.count
    ? ""
    : "Sipariş güncellenemedi. Güncel durumu ve ödeme bilgisini kontrol edin.";
}

export async function cancelOrder(_: string, data: FormData) {
  await requireAdmin();
  if ((await headers()).get("origin") !== "http://localhost:3188")
    return "Yerel erişim gerekli.";
  const number = String(data.get("number") ?? "").trim();
  if (!number) return "Sipariş numarası geçersiz.";
  let restoredStock = false;
  try {
    const cancelled = await db.$transaction(
      async (tx) => {
        const order = await tx.order.findUnique({
          where: { number },
          select: {
            id: true,
            status: true,
            payment: true,
            items: { select: { productId: true, quantity: true } },
          },
        });
        if (!order || !productionStages.some((s) => s === order.status))
          return false;
        const updated = await tx.order.updateMany({
          where: { id: order.id, status: order.status },
          data: { status: cancelledStage },
        });
        if (!updated.count) return false;
        if (actionablePayments.some((p) => p === order.payment)) {
          for (const item of order.items) {
            await tx.product.update({
              where: { id: item.productId },
              data: { stock: { increment: item.quantity } },
            });
          }
          restoredStock = true;
        }
        return true;
      },
      { isolationLevel: "Serializable", timeout: 20000 },
    );
    if (!cancelled)
      return "Sipariş iptal edilemedi. Kargoya verilmiş veya zaten iptal edilmiş olabilir.";
  } catch {
    return "Sipariş iptal edilirken bir hata oluştu. Tekrar deneyin.";
  }
  orderCancelNotice(number);
  if (restoredStock) updateTag(catalogTag);
  revalidatePath("/admin", "layout");
  revalidatePath("/hesabim");
  return "";
}

export async function updateTracking(_: string, data: FormData) {
  await requireAdmin();
  if ((await headers()).get("origin") !== "http://localhost:3188")
    return "Yerel erişim gerekli.";
  const number = String(data.get("number") ?? "").trim();
  const trackingNumber = String(data.get("trackingNumber") ?? "").trim();
  if (!number) return "Sipariş numarası geçersiz.";
  if (trackingNumber && !trackingPattern.test(trackingNumber))
    return "DHL takip numarası 4–50 karakter harf, rakam veya tire içermelidir.";
  const result = await db.order.updateMany({
    where: {
      number,
      status: { in: [orderStages[3], orderStages[4]] },
    },
    data: { trackingNumber: trackingNumber || null },
  });
  if (!result.count)
    return "Takip numarası yalnızca kargoya verilmiş veya teslim edilmiş siparişlerde güncellenebilir.";
  revalidatePath("/admin", "layout");
  revalidatePath("/hesabim");
  return trackingNumber
    ? "Takip numarası güncellendi."
    : "Takip numarası kaldırıldı.";
}

class InvalidOrder extends Error {}
export async function createPhoneOrder(form: FormData) {
  await requireAdmin();
  if ((await headers()).get("origin") !== "http://localhost:3188")
    return { error: "Yerel erişim gerekli." };
  const field = (key: string) => String(form.get(key) ?? "").trim();
  const recipientName = field("recipientName"),
    recipientPhone = field("recipientPhone"),
    address = field("address"),
    note = field("note"),
    requestId = field("requestId");
  if (
    !/^[a-f0-9-]{36}$/.test(requestId) ||
    recipientName.length < 2 ||
    recipientName.length > 100 ||
    !/^\+?[0-9() -]{10,22}$/.test(recipientPhone) ||
    recipientPhone.replace(/\D/g, "").length < 10 ||
    !address ||
    address.length > 500 ||
    note.length > 500
  )
    return { error: "Alıcı adı, telefon ve adresi kontrol edin." };
  const ids = [
    ...new Set(
      [...form.keys()]
        .filter((k) => k.startsWith("qty:") && Number(field(k)) > 0)
        .map((k) => k.slice(4)),
    ),
  ].sort();
  if (!ids.length) return { error: "En az bir ürün seçin." };
  let number: string;
  try {
    number = await db.$transaction(
      async (tx) => {
        const id = "phone-" + requestId;
        const existing = await tx.order.findUnique({ where: { id } });
        if (existing) return existing.number;
        const products = await tx.product.findMany({
          where: { id: { in: ids }, active: true },
          orderBy: { id: "asc" },
        });
        if (products.length !== ids.length)
          throw new InvalidOrder("Ürün listesi değişti. Sayfayı yenileyin.");
        const items = products.map((p) => {
          const quantity = Number(field("qty:" + p.id));
          if (
            !Number.isSafeInteger(quantity) ||
            quantity < 1 ||
            quantity > p.stock
          )
            throw new InvalidOrder(p.name + " için stok yetersiz.");
          if (String(p.priceKurus) !== field("price:" + p.id))
            throw new InvalidOrder("Fiyat değişti. Sayfayı yenileyin.");
          return {
            productId: p.id,
            name: p.name,
            image: p.image,
            description: p.description,
            priceKurus: p.priceKurus,
            quantity,
          };
        });
        const subtotal = items.reduce(
          (n, i) => n + i.quantity * i.priceKurus,
          0,
        );
        const rules = await tx.shippingSettings.findUniqueOrThrow({
          where: { id: 1 },
        });
        const feeKurus = shippingFee(subtotal, rules);
        if (subtotal < rules.minimumKurus || String(feeKurus) !== field("fee"))
          throw new InvalidOrder(
            "Minimum tutarı ve kargo ayarlarını kontrol edip sayfayı yenileyin.",
          );
        for (const item of items) {
          const result = await tx.product.updateMany({
            where: {
              id: item.productId,
              active: true,
              stock: { gte: item.quantity },
              priceKurus: item.priceKurus,
            },
            data: { stock: { decrement: item.quantity } },
          });
          if (!result.count)
            throw new InvalidOrder("Stok değişti. Ürünleri kontrol edin.");
        }
        const order = await tx.order.create({
          data: {
            id,
            recipientName,
            recipientPhone,
            recipientEmail: "",
            address,
            note,
            delivery: carrier,
            feeKurus,
            method: "Telefon",
            payment: paymentStates.manual,
            items: { create: items },
          },
        });
        return order.number;
      },
      { isolationLevel: "Serializable", timeout: 20000 },
    );
  } catch (error) {
    return {
      error:
        error instanceof InvalidOrder
          ? error.message
          : "Sipariş kaydedilemedi. Sipariş listesini ve stoğu kontrol edin.",
    };
  }
  updateTag(catalogTag);
  revalidatePath("/admin", "layout");
  return { number };
}

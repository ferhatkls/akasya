"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { Prisma } from "@prisma/client";
import { db, catalogTag } from "@/lib/db";
import { requireCustomer, customerCart } from "@/lib/customer";
import { cartVersion, localCheckout, quoteShipping } from "@/lib/checkout";
import { carrier, paymentStates } from "@/lib/order";

class CheckoutError extends Error {}
const changed =
  "Sepetiniz veya fiyatlar değişti. Sepete dönüp tekrar kontrol edin.";

export async function placeTestOrder(form: FormData) {
  if (
    !(await localCheckout()) ||
    (await headers()).get("origin") !== "http://localhost:3188"
  )
    return "Test siparişi yalnızca yerel mağazada kullanılabilir.";
  const user = await requireCustomer();
  const field = (key: string) => String(form.get(key) ?? "").trim();
  const recipientName = field("recipientName"),
    recipientPhone = field("recipientPhone"),
    addressId = field("addressId"),
    note = field("note");
  if (
    recipientName.length < 2 ||
    recipientName.length > 100 ||
    !/^\+?[0-9() -]{10,22}$/.test(recipientPhone) ||
    recipientPhone.replace(/\D/g, "").length < 10 ||
    note.length > 500
  )
    return "Alıcı adı, telefon ve sipariş notunu kontrol edin.";
  const session = customerCart(user.id);
  let number: string;
  try {
    number = await db.$transaction(
      async (tx) => {
        const rows = await tx.cartItem.findMany({
          where: { session, product: { active: true } },
          orderBy: { productId: "asc" },
          include: { product: true },
        });
        if (!rows.length || cartVersion(rows) !== field("version"))
          throw new CheckoutError(changed);
        const rules = await tx.shippingSettings.findUniqueOrThrow({
          where: { id: 1 },
        });
        const quote = quoteShipping(
          rows.reduce((sum, r) => sum + r.quantity * r.product.priceKurus, 0),
          rules,
        );
        if (quote.minimumWarning) throw new CheckoutError(quote.minimumWarning);
        if (field("fee") !== String(quote.feeKurus))
          throw new CheckoutError(
            "Kargo ücreti değişti. Sepete dönüp toplamı tekrar kontrol edin.",
          );
        let address;
        if (addressId === "new") {
          const fields = {
            title: field("title"),
            city: field("city"),
            district: field("district"),
            details: field("details"),
          };
          if (Object.values(fields).some((x) => !x || x.length > 400))
            throw new CheckoutError("Yeni adres alanlarını kontrol edin.");
          address = await tx.address.create({
            data: { ...fields, customerId: user.id },
          });
        } else {
          address = await tx.address.findFirst({
            where: { id: addressId, customerId: user.id },
          });
          if (
            !address ||
            address.updatedAt.toISOString() !== field("addressVersion")
          )
            throw new CheckoutError(
              "Adres değişti. Sayfayı yenileyip adresinizi tekrar seçin.",
            );
        }
        for (const { productId, quantity, product } of rows) {
          if (quantity < 1) throw new CheckoutError(changed);
          const result = await tx.product.updateMany({
            where: {
              id: productId,
              active: true,
              priceKurus: product.priceKurus,
              stock: { gte: quantity },
            },
            data: { stock: { decrement: quantity } },
          });
          if (!result.count)
            throw new CheckoutError(
              product.name + " için stok yetersiz. Sepetinizi kontrol edin.",
            );
        }
        const order = await tx.order.create({
          data: {
            customerId: user.id,
            recipientName,
            recipientPhone,
            recipientEmail: user.email,
            address:
              address.details + " · " + address.district + " / " + address.city,
            note,
            delivery: carrier,
            feeKurus: quote.feeKurus,
            isTest: true,
            method: "Test",
            payment: paymentStates.test,
            items: {
              create: rows.map(({ productId, quantity, product }) => ({
                productId,
                quantity,
                name: product.name,
                image: product.image,
                description: product.description,
                priceKurus: product.priceKurus,
              })),
            },
          },
          select: { number: true },
        });
        const cleared = await tx.cartItem.deleteMany({
          where: { session, productId: { in: rows.map((r) => r.productId) } },
        });
        if (cleared.count !== rows.length) throw new CheckoutError(changed);
        return order.number;
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
        timeout: 20000,
      },
    );
  } catch (error) {
    if (error instanceof CheckoutError) return error.message;
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2034"
    )
      return "Sepet veya stok aynı anda güncellendi. Siparişlerinizi ve sepetinizi kontrol edin.";
    console.error(
      "Test siparişi kaydedilemedi",
      error instanceof Prisma.PrismaClientKnownRequestError
        ? error.code
        : "transaction",
    );
    return "Sipariş kaydedilemedi. Siparişlerinizi kontrol edip yeniden deneyin.";
  }
  updateTag(catalogTag);
  revalidatePath("/admin", "layout");
  revalidatePath("/hesabim");
  revalidatePath("/sepet");
  redirect("/hesabim?bolum=siparisler&siparis=" + encodeURIComponent(number));
}

import "server-only";
import { Prisma, type SandboxCheckout } from "@prisma/client";
import { db } from "./db";
import { customerCart } from "./customer";
import { cartVersion, quoteShipping } from "./checkout";
import { carrier, paymentStates } from "./order";
export class CheckoutError extends Error {}
const changed =
  "Sepetiniz veya fiyatlar değişti. Sepete dönüp tekrar kontrol edin.";

export async function prepare(customerId: string, form: FormData) {
  const session = customerCart(customerId);
  const field = (key: string) => String(form.get(key) ?? "").trim();
  if (!form.has("terms"))
    throw new CheckoutError(
      "Devam etmek için Mesafeli Satış Sözleşmesi ve İptal/İade Koşullarını onaylayın.",
    );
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
    throw new CheckoutError(
      "Alıcı adı, telefon ve sipariş notunu kontrol edin.",
    );

  const rows = await db.cartItem.findMany({
    where: { session, product: { active: true } },
    orderBy: { productId: "asc" },
    include: { product: true },
  });
  if (!rows.length || cartVersion(rows) !== field("version"))
    throw new CheckoutError(changed);
  const rules = await db.shippingSettings.findUniqueOrThrow({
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
    address = fields;
  } else {
    address = await db.address.findFirst({
      where: { id: addressId, customerId },
    });
    if (!address || address.updatedAt.toISOString() !== field("addressVersion"))
      throw new CheckoutError(
        "Adres değişti. Sayfayı yenileyip adresinizi tekrar seçin.",
      );
  }

  const items = rows.map(({ productId, quantity, product }) => {
    if (quantity < 1 || quantity > product.stock)
      throw new CheckoutError("Sepetinizde yeterli stoğu olmayan ürün var.");
    return {
      id: productId,
      name: product.name,
      amount: quantity * product.priceKurus,
    };
  });
  if (quote.feeKurus)
    items.push({ id: "shipping", name: carrier, amount: quote.feeKurus });
  const draft = {
    version: cartVersion(rows),
    recipientName,
    recipientPhone,
    note,
    feeKurus: quote.feeKurus,
    newAddress: addressId === "new",
    address: {
      title: address.title,
      city: address.city,
      district: address.district,
      details: address.details,
    },
  };
  return {
    draft,
    items,
    totalKurus: items.reduce((sum, item) => sum + item.amount, 0),
  };
}
export async function complete(attempt: SandboxCheckout, paymentId: string) {
  const {
    version,
    recipientName,
    recipientPhone,
    note,
    feeKurus,
    address,
    newAddress,
  } = attempt.draft as Awaited<ReturnType<typeof prepare>>["draft"];
  const session = customerCart(attempt.customerId);
  return db.$transaction(
    async (tx) => {
      const claim = await tx.sandboxCheckout.updateMany({
        where: {
          id: attempt.id,
          orderNumber: null,
          expiresAt: { gt: new Date() },
        },
        data: { paymentId },
      });
      if (!claim.count) throw new CheckoutError(changed);
      const customer = await tx.customer.findUniqueOrThrow({
        where: { id: attempt.customerId, active: true },
        select: { email: true },
      });
      const rows = await tx.cartItem.findMany({
        where: { session, product: { active: true } },
        orderBy: { productId: "asc" },
        include: { product: true },
      });
      if (
        !rows.length ||
        cartVersion(rows) !== version ||
        rows.reduce(
          (sum, r) => sum + r.quantity * r.product.priceKurus,
          feeKurus,
        ) !== attempt.totalKurus
      )
        throw new CheckoutError(changed);
      if (newAddress)
        await tx.address.create({
          data: { ...address, customerId: attempt.customerId },
        });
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
          id: "sandbox-" + attempt.id,
          customerId: attempt.customerId,
          recipientName,
          recipientPhone,
          recipientEmail: customer.email,
          address:
            address.details + " · " + address.district + " / " + address.city,
          note,
          delivery: carrier,
          feeKurus: feeKurus,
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

      await tx.sandboxCheckout.update({
        where: { id: attempt.id },
        data: { orderNumber: order.number, draft: {} },
      });
      return order.number;
    },
    {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      timeout: 20000,
    },
  );
}

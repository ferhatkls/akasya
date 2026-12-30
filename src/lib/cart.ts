import { cartVersion, quoteShipping } from "./checkout";
import { cache } from "react";
import { cookies } from "next/headers";
import { db, price } from "./db";
import { customer, customerCart, hash } from "./customer";
export const cart = cache(async () => {
  const token = (await cookies()).get("akasya_cart")?.value;
  const user = await customer();
  const session = user ? customerCart(user.id) : token ? hash(token) : null;
  const rows = session
    ? await db.cartItem.findMany({
        where: { session, product: { active: true } },
        include: {
          product: {
            select: {
              id: true,
              name: true,
              slug: true,
              image: true,
              priceKurus: true,
              stock: true,
            },
          },
        },
        orderBy: { productId: "asc" },
      })
    : [];
  const lines = rows.map(({ product: p, quantity }) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    image: p.image,
    canAdd: quantity < p.stock,
    exceedsStock: quantity > p.stock,
    quantity,
    price: price(p.priceKurus),
    amount: price(p.priceKurus * quantity),
  }));
  const subtotalKurus = rows.reduce(
    (n, r) => n + r.quantity * r.product.priceKurus,
    0,
  );
  const shipping = lines.length
    ? quoteShipping(
        subtotalKurus,
        await db.shippingSettings.findUniqueOrThrow({ where: { id: 1 } }),
      )
    : null;
  return {
    lines,
    shipping,
    count: lines.reduce((n, i) => n + i.quantity, 0),
    total: price(subtotalKurus),
    subtotalKurus,
    version: cartVersion(rows),
  };
});

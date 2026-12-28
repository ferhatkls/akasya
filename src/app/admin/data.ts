import { cache } from "react";
import { db, price } from "@/lib/db";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
export async function localOnly() {
  if (
    process.env.NODE_ENV !== "development" ||
    (await headers()).get("host") !== "localhost:3188"
  )
    notFound();
}
export const counters = cache(async () => {
  await localOnly();
  const [siparisler, uretim, mesajlar] = await Promise.all([
    db.order.count({ where: { status: "Yeni" } }),
    db.order.count({
      where: {
        status: { in: ["Onaylandı", "Hazırlanıyor", "Paketleniyor", "Hazır"] },
      },
    }),
    db.message.count({ where: { read: false } }),
  ]);
  return { siparisler, uretim, mesajlar };
});
export const getSales = cache(async () => {
  await localOnly();
  const orders = await db.order.findMany({
    include: { customer: true, items: true },
    orderBy: { createdAt: "desc" },
  });
  return orders.map((o) => {
    const items = o.items.map((p) => ({
      name: p.name,
      image: p.image,
      description: p.description,
      qty: p.quantity,
      price: price(p.priceKurus),
      amount: (p.priceKurus * p.quantity) / 100,
    }));
    const subtotal = items.reduce((s, p) => s + p.amount, 0),
      fee = o.feeKurus / 100;
    return {
      id: o.number,
      timestamp: o.createdAt.getTime(),
      day: o.createdAt.toLocaleDateString("tr-TR", {
        timeZone: "Europe/Istanbul",
      }),
      time: o.createdAt.toLocaleTimeString("tr-TR", {
        timeZone: "Europe/Istanbul",
        hour: "2-digit",
        minute: "2-digit",
      }),
      name: o.customer.name,
      email: o.customer.email,
      phone: o.customer.phone ?? "",
      slot: o.slot,
      note: o.note,
      status: o.status,
      method: o.method,
      payment: o.payment,
      branch: o.branch,
      address: o.address,
      delivery: o.delivery,
      items,
      subtotal,
      fee,
      total: subtotal + fee,
    };
  });
});
export type Sale = Awaited<ReturnType<typeof getSales>>[number];

import { actionablePayments, orderStages, productionStages } from "@/lib/order";
import { requireAdmin } from "@/lib/admin";
import { cache } from "react";
import { db, price } from "@/lib/db";
export const counters = cache(async () => {
  await requireAdmin();
  const [siparisler, uretim, mesajlar] = await Promise.all([
    db.order.count({ where: { status: orderStages[0] } }),
    db.order.count({
      where: {
        status: { in: productionStages },
        payment: { in: actionablePayments },
      },
    }),
    db.message.count({ where: { read: false } }),
  ]);
  return { siparisler, uretim, mesajlar };
});
export const getSales = cache(async () => {
  await requireAdmin();
  const orders = await db.order.findMany({
    include: { items: true, history: { orderBy: { id: "asc" } } },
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
      isTest: o.isTest,
      history: o.history.map((h) => ({
        id: h.id,
        status: h.status,
        time: h.createdAt.toLocaleString("tr-TR", {
          timeZone: "Europe/Istanbul",
        }),
      })),
      name: o.recipientName,
      email: o.recipientEmail,
      phone: o.recipientPhone,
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

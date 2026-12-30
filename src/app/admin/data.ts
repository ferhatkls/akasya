import { Prisma } from "@prisma/client";
import { actionablePayments, orderStages, productionStages } from "@/lib/order";
import { requireAdmin } from "@/lib/admin";
import { cache } from "react";
import { db, price } from "@/lib/db";
export const counters = cache(async () => {
  await requireAdmin();
  const [counts] = await db.$queryRaw<
    { siparisler: number; uretim: number; mesajlar: number }[]
  >`
SELECT (count(*) FILTER (WHERE status=${orderStages[0]}))::int AS siparisler,
(count(*) FILTER (WHERE payment IN (${Prisma.join(actionablePayments)})))::int AS uretim,
(SELECT count(*)::int FROM "Message" WHERE "read"=false) AS mesajlar
FROM "Order" WHERE status IN (${Prisma.join(productionStages)})`;
  return counts;
});
export const getSales = cache(
  async (view: "orders" | "reports" | "production" = "orders") => {
    await requireAdmin();
    const orders = await db.order.findMany({
      where:
        view === "production"
          ? {
              payment: { in: actionablePayments },
              status: { in: productionStages },
            }
          : view === "reports"
            ? { isTest: false, method: { not: "Telefon" } }
            : undefined,
      include: {
        items: true,
        history: view === "orders" ? { orderBy: { id: "asc" } } : false,
      },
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
        history: (o.history ?? []).map((h) => ({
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
        method:
          o.isTest && o.id.startsWith("sandbox-") ? "iyzico Sandbox" : o.method,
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
  },
);
export type Sale = Awaited<ReturnType<typeof getSales>>[number];

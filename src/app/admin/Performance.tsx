import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import Trends from "./Trends";
export default async function Performance() {
  await requireAdmin();
  const hour = 3600000,
    day = 24 * hour;
  const now = new Date(Date.now() + 3 * hour);
  const today =
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) -
    3 * hour;
  const months = Array.from(
    { length: 12 },
    (_, i) =>
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11 + i, 1) - 3 * hour,
  );
  const days = (n: number) =>
    Array.from({ length: n }, (_, i) => today - (n - i - 1) * day);
  const since = { gte: new Date(months[0]) };
  const [sales, customers] = await Promise.all([
    db.order.findMany({
      where: { createdAt: since, isTest: false, method: { not: "Telefon" } },
      select: {
        createdAt: true,
        payment: true,
        feeKurus: true,
        items: { select: { priceKurus: true, quantity: true } },
      },
    }),
    db.customer.findMany({
      where: { createdAt: since },
      select: { createdAt: true },
    }),
  ]);
  const periods = [
    {
      name: "Gün",
      times: Array.from({ length: 12 }, (_, i) => today + 2 * i * hour),
    },
    { name: "Hafta", times: days(7) },
    { name: "Ay", times: days(30).filter((_, i) => i % 3 === 0) },
    { name: "Yıl", times: months },
  ].map(({ name, times }) => {
    const rows = sales.filter((o) => o.createdAt.getTime() >= times[0]),
      paid = rows.filter((o) => o.payment === "Ödendi");
    const labels = times.map((t) =>
      new Intl.DateTimeFormat("tr-TR", {
        timeZone: "Europe/Istanbul",
        ...(name === "Gün"
          ? { hour: "2-digit" }
          : name === "Yıl"
            ? { month: "short" }
            : { month: "2-digit", day: "2-digit" }),
      }).format(t),
    );
    const values = times.map((t, i) =>
      paid
        .filter(
          (o) =>
            o.createdAt.getTime() >= t &&
            o.createdAt.getTime() < (times[i + 1] ?? Infinity),
        )
        .reduce(
          (a, o) =>
            a +
            o.feeKurus +
            o.items.reduce((n, p) => n + p.priceKurus * p.quantity, 0),
          0,
        ),
    );
    return {
      name,
      labels,
      values,
      orders: rows.length,
      paid: paid.length,
      customers: customers.filter((c) => c.createdAt.getTime() >= times[0])
        .length,
    };
  });
  return <Trends periods={periods} />;
}

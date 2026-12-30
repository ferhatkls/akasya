import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { paymentStates } from "@/lib/order";

const hour = 3600000,
  day = 24 * hour;
const format = (date: number, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    ...options,
  }).format(date);

export default async function getPerformance() {
  await requireAdmin();
  const cutoff = Date.now();
  // Istanbul uses UTC+3 throughout the year.
  const now = new Date(cutoff + 3 * hour);
  const today = Math.floor(now.getTime() / day) * day - 3 * hour;
  const months = Array.from(
    { length: 12 },
    (_, i) =>
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11 + i, 1) - 3 * hour,
  );
  const days = (count: number, step = 1) =>
    Array.from(
      { length: count },
      (_, i) => today - (count * step - 1 - i * step) * day,
    );
  const createdAt = { gte: new Date(months[0]), lte: new Date(cutoff) };
  const [sales, customers] = await Promise.all([
    db.order.findMany({
      where: { createdAt },
      orderBy: { createdAt: "desc" },
      select: {
        createdAt: true,
        method: true,
        isTest: true,
        payment: true,
        feeKurus: true,
        items: {
          select: {
            productId: true,
            name: true,
            quantity: true,
            priceKurus: true,
          },
        },
      },
    }),
    db.customer.findMany({
      where: { createdAt, demo: false },
      select: { createdAt: true },
    }),
  ]);
  const hasLive = sales.some((o) => !o.isTest && o.method !== "Telefon");
  const hasLocal = sales.some((o) => o.isTest);
  return [
    {
      name: "Gün",
      times: Array.from({ length: 12 }, (_, i) => today + i * 2 * hour),
    },
    { name: "Hafta", times: days(7) },
    { name: "Ay", times: days(10, 3) },
    { name: "Yıl", times: months },
  ].map(({ name, times }) => {
    const label = (t: number) =>
      format(
        t,
        name === "Gün"
          ? { hour: "2-digit", minute: "2-digit" }
          : name === "Yıl"
            ? { month: "short", year: "2-digit" }
            : { day: "2-digit", month: "2-digit" },
      );
    const range = (t: number) =>
      format(t, { day: "numeric", month: "short", year: "numeric" });
    const bucket = (date: Date) =>
      times.findLastIndex((t) => date.getTime() >= t);
    const groups = ["Online", hasLive ? "Yerel" : "Online", "Telefon"].map(
      (title) => ({
        title,
        orders: times.map(() => 0),
        values: times.map(() => 0),
        paidCounts: times.map(() => 0),
        paid: 0,
        products: new Map<
          string,
          { id: string; name: string; quantity: number }
        >(),
      }),
    );
    for (const sale of sales) {
      const i = bucket(sale.createdAt);
      if (i < 0) continue;
      const group = groups[sale.isTest ? 1 : sale.method === "Telefon" ? 2 : 0];
      group.orders[i]++;
      if (
        sale.payment !==
        (sale.isTest
          ? paymentStates.test
          : sale.method === "Telefon"
            ? paymentStates.manual
            : paymentStates.paid)
      )
        continue;
      group.paid++;
      group.paidCounts[i]++;
      group.values[i] += sale.feeKurus;
      for (const item of sale.items) {
        group.values[i] += item.priceKurus * item.quantity;
        const row = group.products.get(item.productId) ?? {
          id: item.productId,
          name: item.name,
          quantity: 0,
        };
        row.quantity += item.quantity;
        group.products.set(item.productId, row);
      }
    }
    const members = times.map(() => 0);
    for (const customer of customers) {
      const i = bucket(customer.createdAt);
      if (i >= 0) members[i]++;
    }
    return {
      name,
      range:
        name === "Gün" ? range(today) : range(times[0]) + " – " + range(today),
      labels: times.map(label),
      members,
      groups: groups
        .filter(
          (_, i) => i === 2 || (i === 0 ? hasLive || !hasLocal : hasLocal),
        )
        .map(({ products, ...group }) => ({
          ...group,
          top: [...products.values()]
            .sort(
              (a, b) =>
                b.quantity - a.quantity || a.name.localeCompare(b.name, "tr"),
            )
            .slice(0, 4),
        })),
    };
  });
}

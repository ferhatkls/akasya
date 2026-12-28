import "server-only";
import { PrismaClient } from "@prisma/client";
import { cache } from "react";
const g = globalThis as typeof globalThis & { prisma?: PrismaClient };
export const db = g.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") g.prisma = db;
export const price = (n: number) =>
  new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" }).format(
    n / 100,
  );
export const catalog = cache(async (admin = false) => {
  const [rows, categories] = await Promise.all([
    db.product.findMany({
      where: admin ? {} : { active: true },
      include: { category: true },
      orderBy: { position: "asc" },
    }),
    db.category.findMany({ orderBy: { position: "asc" } }),
  ]);
  return {
    categories,
    products: rows.map((p) => ({
      ...p,
      category: p.category.slug,
      price: price(p.priceKurus),
      badge: p.badge ?? undefined,
    })),
  };
});

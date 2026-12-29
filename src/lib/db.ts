import "server-only";
import { PrismaClient } from "@prisma/client";
import { cache } from "react";
import { unstable_cache } from "next/cache";
const g = globalThis as typeof globalThis & { prisma?: PrismaClient };
export const db = g.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") g.prisma = db;
export const price = (n: number) =>
  new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" }).format(
    n / 100,
  );
export const catalogTag = "storefront-catalog";
async function loadCatalog(admin: boolean) {
  const [rows, categories] = await Promise.all([
    db.product.findMany({
      where: admin ? {} : { active: true },
      omit: { createdAt: true, updatedAt: true },
      orderBy: { position: "asc" },
    }),
    db.category.findMany({ orderBy: { position: "asc" } }),
  ]);
  const slugs = new Map(categories.map((c) => [c.id, c.slug]));
  return {
    categories,
    products: rows.map((p) => ({
      ...p,
      category: slugs.get(p.categoryId ?? "") ?? "",
      price: price(p.priceKurus),
      badge: p.badge ?? undefined,
    })),
  };
}

const publicCatalog = unstable_cache(() => loadCatalog(false), [catalogTag], {
  tags: [catalogTag],
  revalidate: 60,
});

export const catalog = cache((admin = false) =>
  admin ? loadCatalog(true) : publicCatalog(),
);

import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import Table from "./Table";
export default async function Records({ section }: { section: string }) {
  await requireAdmin();
  if (section === "musteriler") {
    const rows = await db.customer.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        name: true,
        phone: true,
        email: true,
        demo: true,
        createdAt: true,
        _count: { select: { orders: true, addresses: true, favorites: true } },
      },
    });
    return rows.length ? (
      <Table
        headers={[
          "Müşteri",
          "Telefon",
          "E-posta",
          "Sipariş",
          "Adres",
          "Favori",
          "Üyelik",
        ]}
        rows={rows.map((c) => [
          c.name,
          c.phone ?? "—",
          c.email,
          c._count.orders,
          c._count.addresses,
          c._count.favorites,
          (c.demo ? "Deneme · " : "") + c.createdAt.toLocaleDateString("tr-TR"),
        ])}
      />
    ) : (
      <p>Henüz kayıtlı müşteri yok.</p>
    );
  }
  return <p>Bu bölüm henüz etkin değil.</p>;
}

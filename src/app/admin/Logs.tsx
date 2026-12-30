import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import Table from "./Table";

export default async function Logs({
  query = "",
  page,
}: {
  query?: string;
  page?: string;
}) {
  await requireAdmin();
  const q = typeof query === "string" ? query.trim().slice(0, 100) : "";
  const n =
    typeof page === "string" && /^[1-9]\d{0,5}$/.test(page) ? Number(page) : 1;
  const size = 30;
  const match = { contains: q, mode: "insensitive" as const };
  const rows = await db.activity.findMany({
    where: q
      ? { OR: [{ area: match }, { event: match }, { target: match }] }
      : {},
    orderBy: { id: "desc" },
    take: size + 1,
    skip: (n - 1) * size,
  });
  const href = (v: number) =>
    "/admin/loglar?q=" + encodeURIComponent(q) + "&sayfa=" + v;
  return (
    <div className="workspace">
      <article>
        <h2>Mağaza hareketleri</h2>
        <p>
          Yeni kayıtlar önce gösterilir. Saatler Türkiye saatidir. Müşteri
          işlemleri ve otomatik stok değişiklikleri de dahildir.
        </p>
        <form method="get" className="tools my-4">
          <label className="grow">
            İşlem kayıtlarında ara
            <input
              name="q"
              type="search"
              defaultValue={q}
              maxLength={100}
              placeholder="Bölüm, işlem, ürün adı veya sipariş numarası"
            />
          </label>
          <button className="tool primary">Ara</button>
          {q && (
            <Link className="tool" href="/admin/loglar">
              Temizle
            </Link>
          )}
        </form>
        {rows.length ? (
          <Table
            headers={["Tarih", "Bölüm", "İşlem", "Kayıt"]}
            rows={rows
              .slice(0, size)
              .map((r) => [
                r.createdAt.toLocaleString("tr-TR", {
                  timeZone: "Europe/Istanbul",
                }),
                r.area,
                r.event,
                r.target || "—",
              ])}
          />
        ) : (
          <p>Eşleşen kayıt yok.</p>
        )}
        <div className="tools mt-4">
          {n > 1 && (
            <Link href={href(n - 1)} className="tool">
              ← Önceki
            </Link>
          )}
          <span>Sayfa {n}</span>
          {rows.length > size && (
            <Link href={href(n + 1)} className="tool">
              Sonraki →
            </Link>
          )}
        </div>
      </article>
    </div>
  );
}

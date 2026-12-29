import { storeSettings } from "@/lib/store-settings";
import { requireAdmin } from "@/lib/admin";
import Link from "next/link";
import Icon from "./Icon";
import Performance from "./Performance";
import Table, { orderHeaders } from "./Table";
import { catalog } from "@/lib/db";
import { counters, getSales } from "./data";
import { money } from "./sales";
export default async function Dashboard() {
  await requireAdmin();
  const [{ products }, sales, counts, settings] = await Promise.all([
    catalog(true),
    getSales(),
    counters(),
    storeSettings(),
  ]);
  const orders = sales.map((o) => [
    "#" + o.id,
    o.name,
    o.time,
    o.status,
    money(o.total),
  ]);
  const top = new Map<string, number>();
  for (const o of sales.filter((o) => o.payment === "Ödendi"))
    for (const p of o.items) top.set(p.name, (top.get(p.name) ?? 0) + p.qty);

  return (
    <>
      <div className="line">
        <h1>Genel Bakış</h1>
        <small className="badge">{products.length} ürün</small>
      </div>
      <h2>Yapılacaklar</h2>
      <div className="grid gap-3 sm:grid-cols-3 mt-3 mb-7">
        {[
          [counts.siparisler, "Yeni sipariş", "siparisler"],
          [
            products.filter((p) => p.stock < settings.lowStock).length,
            "Stoku azalan ürün",
            "urunler?stok=az",
          ],
          [counts.mesajlar, "Yeni mesaj", "mesajlar"],
        ].map(([n, name, url]) => (
          <Link className="task" key={name} href={"/admin/" + url}>
            <b>{n}</b>
            {name}
            <Icon name="chevron_right" />
          </Link>
        ))}
      </div>
      <Performance />
      <div className="grid xl:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)] gap-4 mt-4">
        <article className="min-w-0">
          <div className="line">
            <h2>Son siparişler</h2>
            <Link href="/admin/siparisler">Tümü →</Link>
          </div>
          {!orders.length && <p>Henüz sipariş yok.</p>}
          <Table
            headers={orderHeaders}
            rows={orders.slice(0, 5).map(([id, ...cells]) => [
              <Link
                key={id}
                className="underline"
                href={"/admin/siparisler?id=" + id.slice(1)}
              >
                {id}
              </Link>,
              ...cells,
            ])}
          />
        </article>
        <article>
          <div className="line">
            <h2>En çok satanlar</h2>
            <Link href="/admin/urunler">Ürünler →</Link>
          </div>
          {top.size ? (
            [...top]
              .sort((a, b) => b[1] - a[1])
              .slice(0, 4)
              .map(([name, n]) => (
                <p key={name}>
                  {name} · {n} adet
                </p>
              ))
          ) : (
            <p>Henüz satış yok.</p>
          )}
        </article>
      </div>
    </>
  );
}

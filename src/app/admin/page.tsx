import { storeSettings } from "@/lib/store-settings";
import { requireAdmin } from "@/lib/admin";
import Link from "next/link";
import Icon from "./Icon";
import Trends, { Refresh } from "./Trends";
import getPerformance from "./Performance";
import Table, { orderHeaders } from "./Table";
import { db, price } from "@/lib/db";
import { counters } from "./data";

export default async function Dashboard() {
  await requireAdmin();

  const [products, sales, counts, settings, periods] = await Promise.all([
    db.product.findMany({ select: { stock: true } }),
    db.order.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: {
        number: true,
        recipientName: true,
        method: true,
        createdAt: true,
        status: true,
        feeKurus: true,
        items: { select: { quantity: true, priceKurus: true } },
      },
    }),
    counters(),
    storeSettings(),
    getPerformance(),
  ]);
  const orders = sales.map((o) => [
    "#" + o.number,
    o.recipientName,
    o.method === "Telefon" ? "Telefon" : "Online",
    o.createdAt.toLocaleString("tr-TR", {
      timeZone: "Europe/Istanbul",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
    o.status,
    price(
      o.items.reduce((sum, i) => sum + i.priceKurus * i.quantity, o.feeKurus),
    ),
  ]);
  return (
    <>
      <div className="line">
        <h1>Genel Bakış</h1>
        <div className="flex gap-2 items-center">
          <Link className="badge" href="/admin/urunler">
            {products.length} ürün
          </Link>
          <Refresh />
        </div>
      </div>
      <h2>Yapılacaklar</h2>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4 mt-3 mb-7">
        {[
          [counts.siparisler, "Yeni sipariş", "siparisler?filtre=yeni"],
          [
            products.filter((p) => p.stock < settings.lowStock).length,
            "Stoku azalan ürün",
            "urunler?stok=az",
          ],
          [counts.uretim, "Üretim kuyruğu", "uretim"],
          [counts.mesajlar, "Okunmamış mesaj", "mesajlar?filtre=okunmamis"],
        ].map(([n, name, url]) => (
          <Link className="task" key={name} href={"/admin/" + url}>
            <b>{n}</b>
            {name}
            <Icon name="chevron_right" />
          </Link>
        ))}
      </div>
      <Trends periods={periods} />
      <article className="min-w-0 mt-4">
        <div className="line">
          <h2>Son siparişler · Tüm kanallar</h2>
          <Link href="/admin/siparisler">Tümü →</Link>
        </div>
        {!orders.length && <p>Henüz sipariş yok.</p>}
        <Table
          headers={orderHeaders}
          rows={orders.map(([id, ...cells]) => [
            <Link
              key={id}
              className="underline"
              href={"/admin/siparisler?id=" + encodeURIComponent(id.slice(1))}
            >
              {id}
            </Link>,
            ...cells,
          ])}
        />
      </article>
    </>
  );
}

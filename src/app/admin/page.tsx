import { storeSettings } from "@/lib/store-settings";
import { requireAdmin } from "@/lib/admin";
import Link from "next/link";
import Icon from "./Icon";
import Trends from "./Trends";
import getPerformance from "./Performance";
import Table, { orderHeaders } from "./Table";
import { db, price } from "@/lib/db";
import { counters } from "./data";

export default async function Dashboard() {
  await requireAdmin();

  const [products, sales, counts, settings, top, periods] = await Promise.all([
    db.product.findMany({ select: { stock: true } }),
    db.order.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: {
        number: true,
        recipientName: true,
        createdAt: true,
        status: true,
        feeKurus: true,
        items: { select: { quantity: true, priceKurus: true } },
      },
    }),
    counters(),
    storeSettings(),
    db.orderItem.groupBy({
      by: ["name"],
      where: { order: { payment: "Ödendi", isTest: false } },
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 4,
    }),
    getPerformance(),
  ]);
  const orders = sales.map((o) => [
    "#" + o.number,
    o.recipientName,
    o.createdAt.toLocaleTimeString("tr-TR", {
      timeZone: "Europe/Istanbul",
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
      <Trends periods={periods} />
      <div className="grid xl:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)] gap-4 mt-4">
        <article className="min-w-0">
          <div className="line">
            <h2>Son siparişler</h2>
            <Link href="/admin/siparisler">Tümü →</Link>
          </div>
          {!orders.length && <p>Henüz sipariş yok.</p>}
          <Table
            headers={orderHeaders}
            rows={orders.map(([id, ...cells]) => [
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
          {top.length ? (
            top.map(({ name, _sum }) => (
              <p key={name}>
                {name} · {_sum.quantity} adet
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

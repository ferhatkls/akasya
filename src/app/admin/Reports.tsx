"use client";
import { useState } from "react";
import Table from "./Table";
import { money } from "./sales";
type Row = {
  amount: number;
  id: string;
  date: number;
  name: string;
  total: number;
  method: string;
  status: string;
  delivery: string;
  items: { name: string; qty: number; amount: number }[];
};
const day = 86400000;
function rank(rows: [string, number][], currency = false) {
  const totals = new Map<string, number>();
  for (const [name, n] of rows) totals.set(name, (totals.get(name) ?? 0) + n);
  return totals.size ? (
    [...totals.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, n]) => (
        <div className="entry" key={name}>
          <span className="grow">{name}</span>
          <b>{currency ? money(n) : n}</b>
        </div>
      ))
  ) : (
    <small>Bu dönemde kayıt yok.</small>
  );
}
function download(rows: (string | number)[][]) {
  const url = URL.createObjectURL(
    new Blob(
      [
        "\uFEFF" +
          rows
            .map((r) =>
              r
                .map(
                  (v) =>
                    '"' +
                    String(v)
                      .replace(/^[=+@-]/, "'")
                      .replaceAll('"', '""') +
                    '"',
                )
                .join(";"),
            )
            .join("\r\n"),
      ],
      { type: "text/csv;charset=utf-8" },
    ),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "akasya-rapor.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export default function Reports({
  threshold,
  rows,
  products,
  unread,
  now,
}: {
  threshold: number;
  rows: Row[];
  products: {
    name: string;
    category: string;
    stock: number;
    price: string;
    description: string;
  }[];
  unread: number;
  now: number;
}) {
  const [days, set] = useState(30);
  const start = now - days * day;
  const period = rows.filter((o) => o.date >= start),
    valid = period.filter((o) => !["İptal", "İade edildi"].includes(o.status)),
    paid = valid.filter((o) => o.total > 0),
    total = paid.reduce((a, o) => a + o.total, 0),
    items = paid.flatMap((o) => o.items);
  const previous = rows.filter(
    (o) =>
      o.date < start &&
      o.date >= start - days * day &&
      !["İptal", "İade edildi"].includes(o.status),
  );
  const past = previous.reduce((n, r) => n + r.total, 0);
  const names = new Set(valid.map((o) => o.name)),
    old = new Set(rows.filter((o) => o.date < start).map((o) => o.name));
  const bucket = days <= 30 ? 1 : days === 90 ? 7 : 30;
  const series = Array.from({ length: Math.ceil(days / bucket) }, (_, i) => {
    const date = start + i * bucket * day;
    return {
      date: new Date(date).toLocaleDateString("tr-TR"),
      amount: paid
        .filter((o) => o.date >= date && o.date < date + bucket * day)
        .reduce((a, o) => a + o.total, 0),
    };
  });
  const low = products
    .filter((p) => p.stock < threshold)
    .sort((a, b) => a.stock - b.stock);
  return (
    <>
      <div className="tools">
        {[7, 30, 90, 365].map((d) => (
          <button
            key={d}
            className="tool"
            aria-pressed={days === d}
            onClick={() => set(d)}
          >
            {d === 365 ? "1 yıl" : d + " gün"}
          </button>
        ))}
        <span>Son {days} gün · İptal ve iadeler hariç</span>
      </div>
      <div className="tools">
        <b>CSV indir</b>
        <button
          className="tool"
          onClick={() =>
            download([
              ["Sipariş", "Durum", "Tutar"],
              ...period.map((o) => [o.id, o.status, o.amount]),
            ])
          }
        >
          Sipariş listesi
        </button>
        <button className="tool" disabled title="Fatura bağlantısı gerekli">
          Fatura kalemleri (KDV’li)
        </button>
        <button
          className="tool"
          onClick={() =>
            download([
              ["Ürün", "Kategori", "Fiyat", "Stok"],
              ...products.map((p) => [p.name, p.category, p.price, p.stock]),
            ])
          }
        >
          Ürün ve stok listesi
        </button>
      </div>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        {[
          ["Ciro", money(total), "Önceki dönem " + money(past)],
          ["Sipariş", valid.length, "Önceki dönem " + previous.length],
          [
            "Ortalama sepet",
            paid.length ? money(total / paid.length) : "—",
            "Ödenen siparişler",
          ],
          [
            "İptal / iade oranı",
            period.length
              ? "%" + Math.round(100 * (1 - valid.length / period.length))
              : "—",
            "Tüm siparişler",
          ],
          ["Verilen indirim", "—", "Kupon ve puan bağlantısı yok"],
          [
            "Tekrar eden müşteri",
            names.size
              ? "%" +
                Math.round(
                  (100 * [...names].filter((n) => old.has(n)).length) /
                    names.size,
                )
              : "—",
            "Önceden sipariş verenler",
          ],
          ["Hazırlık süresi", "—", "Durum geçmişi bağlı değil"],
          ["Cevap bekleyen mesaj", unread, "Okunmamış site mesajları"],
        ].map(([label, value, hint]) => (
          <article className="stat" key={label}>
            {label}
            <strong>{value}</strong>
            <small>{hint}</small>
          </article>
        ))}
      </div>
      <article>
        <h2>
          Ciro · {bucket === 1 ? "Günlük" : bucket === 7 ? "Haftalık" : "Aylık"}
        </h2>
        {total ? (
          <div className="bars">
            {series.map((s) => (
              <div key={s.date}>
                <div
                  className="bar"
                  title={s.date + " · " + money(s.amount)}
                  style={{
                    height:
                      (90 * s.amount) /
                        Math.max(...series.map((t) => t.amount)) +
                      "%",
                  }}
                />
              </div>
            ))}
          </div>
        ) : (
          <p>Bu dönemde ödenmiş sipariş yok.</p>
        )}
        <small>
          {series[0].date} – {new Date(now).toLocaleDateString("tr-TR")} · Zirve{" "}
          {money(Math.max(...series.map((s) => s.amount)))}
        </small>
      </article>
      <div className="fields">
        {Object.entries({
          "Teslimat biçimi": rank(valid.map((o) => [o.delivery, 1])),

          "Kategoriye göre ciro": rank(
            items.map((p) => [
              products.find((i) => i.name === p.name)?.category ?? "Diğer",
              p.amount,
            ]),
            true,
          ),
          "En çok satan ürünler": rank(
            items.map((p) => [p.name, p.amount]),
            true,
          ),
          "Haftanın günlerine göre sipariş": rank(
            valid.map((o) => [
              new Date(o.date).toLocaleDateString("tr-TR", {
                weekday: "long",
                timeZone: "Europe/Istanbul",
              }),
              1,
            ]),
          ),
          "Sipariş durumları": rank(period.map((o) => [o.status, 1])),
          "Ödeme yöntemine göre": rank(
            paid.map((o) => [o.method, o.total]),
            true,
          ),
          "En çok sipariş gelen iller": (
            <small>İl bilgisi teslimat adresine bağlanmadı.</small>
          ),
        }).map(([name, content]) => (
          <article key={name}>
            <h2>{name}</h2>
            {content}
          </article>
        ))}
      </div>
      <article>
        <h2>Stoğu azalan veya biten ürünler</h2>
        <Table
          headers={["Ürün", "Gramaj / paket", "Stok"]}
          rows={low.map((p) => [p.name, p.description, p.stock])}
        />
        {!low.length && <p>Stok uyarısı yok.</p>}
      </article>
      <article>
        <h2>Ziyaretçi analizi</h2>
        <p>
          Looker Studio bağlantısı henüz kurulmadı. Rapor adresi Ayarlar
          bölümündeki SEO ve takip alanından yönetilecek.
        </p>
      </article>
    </>
  );
}

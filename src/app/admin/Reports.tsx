"use client";
import Link from "next/link";
import { useState } from "react";
import Table from "./Table";
import { Refresh } from "./Trends";

type Row = {
  id: string;
  date: number;
  customer: number | null;
  channel: string;
  counted: boolean;
  status: string;
  payment: string;
  method: string;
  delivery: string;
  amount: number;
  fee: number;
  packed: number | null;
  items: { id: string; name: string; qty: number; amount: number }[];
};
type Product = {
  id: string;
  name: string;
  category: string;
  stock: number;
  priceKurus: number;
  description: string;
};
const day = 86400000,
  offset = 3 * 3600000;
const iso = (t: number) => new Date(t + offset).toISOString().slice(0, 10);
const startOf = (date: string) => Date.parse(date + "T00:00:00+03:00");
const date = (t: number) => iso(t).split("-").reverse().join(".");
const format = new Intl.NumberFormat("tr-TR", {
  style: "currency",
  currency: "TRY",
});
const money = (n: number) => format.format(n / 100);
const decimal = (n: number) => (n / 100).toFixed(2).replace(".", ",");
const sum = (rows: Row[]) => rows.reduce((n, r) => n + r.amount, 0);
function download(name: string, rows: (string | number)[][]) {
  const csv = rows
    .map((row) =>
      row
        .map(
          (value) =>
            '"' +
            String(value)
              .replace(/^[\s]*[=+@-]/, "'" + "$&")
              .replaceAll('"', '""') +
            '"',
        )
        .join(";"),
    )
    .join("\r\n");
  const url = URL.createObjectURL(
    new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "akasya-" + name + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function rank(rows: [string, number][], currency = false) {
  const totals = new Map<string, number>();
  for (const [name, n] of rows) totals.set(name, (totals.get(name) ?? 0) + n);
  return totals.size ? (
    [...totals]
      .sort((a, b) => b[1] - a[1])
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
function timeline(start: number, end: number, orders: Row[]) {
  const days = (end - start) / day,
    monthly = days > 100,
    step = days <= 31 ? 1 : 7;
  const series = [];
  for (let t = start; t < end;) {
    const d = new Date(t + offset);
    const next = Math.min(
      end,
      monthly
        ? Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1) - offset
        : t + step * day,
    );
    series.push({
      start: t,
      end: next,
      label: next === t + day ? date(t) : date(t) + " – " + date(next - day),
      value: 0,
    });
    t = next;
  }
  for (const o of orders) {
    const part = series.find((s) => o.date >= s.start && o.date < s.end);
    if (part) part.value += o.amount;
  }
  return {
    series,
    unit: monthly ? "Aylık" : step === 1 ? "Günlük" : "Haftalık",
  };
}
export default function Reports({
  threshold,
  rows,
  products,
  unread,
  now,
  channels,
}: {
  threshold: number;
  rows: Row[];
  products: Product[];
  unread: number;
  now: number;
  channels: { id: string; title: string }[];
}) {
  const today = iso(now);
  const [range, setRange] = useState({ from: iso(now - 29 * day), to: today });
  const [source, choose] = useState(channels[0].id);
  const [page, goto] = useState(0);
  const channel = channels.find((c) => c.id === source) ?? channels[0];
  const start = startOf(range.from),
    end = startOf(range.to) + day;
  const duration = end - start;
  const all = rows.filter((o) => o.channel === channel.id);
  const period = all.filter((o) => o.date >= start && o.date < end);
  const counted = period.filter((o) => o.counted);
  const previous = all.filter(
    (o) => o.date >= start - duration && o.date < start,
  );
  const past = sum(previous.filter((o) => o.counted));
  const total = sum(counted);
  const shipping = counted.reduce((n, o) => n + o.fee, 0);
  const clients = new Set(
    counted.map((o) => o.customer).filter((n) => n !== null),
  );
  const purchases = new Map<number, number>();
  for (const o of all)
    if (o.counted && o.date < end && o.customer !== null)
      purchases.set(o.customer, (purchases.get(o.customer) ?? 0) + 1);
  const returning = [...clients].filter(
    (id) => (purchases.get(id) ?? 0) > 1,
  ).length;
  const packed = counted.flatMap((o) =>
    o.packed !== null && o.packed >= o.date ? [o.packed - o.date] : [],
  );
  const average = packed.length
    ? Math.round(packed.reduce((a, b) => a + b, 0) / packed.length / 60000)
    : 0;
  const productsById = new Map(products.map((p) => [p.id, p]));
  const sold = new Map<
    string,
    { id: string; name: string; category: string; qty: number; amount: number }
  >();
  for (const o of counted)
    for (const item of o.items) {
      const p = productsById.get(item.id);
      const line = sold.get(item.id) ?? {
        id: item.id,
        name: item.name,
        category: p?.category ?? "Kategorisiz",
        qty: 0,
        amount: 0,
      };
      line.qty += item.qty;
      line.amount += item.amount;
      sold.set(item.id, line);
    }
  const lines = [...sold.values()].sort(
    (a, b) => b.qty - a.qty || a.name.localeCompare(b.name, "tr"),
  );
  const low = products
    .filter((p) => p.stock < threshold || p.stock === 0)
    .sort((a, b) => a.stock - b.stock);
  const heading = channel.id === "phone" ? "Sipariş tutarı" : "Ciro";
  const file = channel.title + "-" + range.from + "-" + range.to;
  const current = Math.min(
    page,
    Math.max(0, Math.ceil(period.length / 10) - 1),
  );
  function change(from: string, to: string) {
    setRange({ from, to });
    goto(0);
  }
  return (
    <>
      <article>
        <div className="line">
          <div className="tabs" role="group" aria-label="Sipariş kaynağı">
            {channels.map((c) => (
              <button
                key={c.id}
                aria-pressed={channel.id === c.id}
                onClick={() => {
                  choose(c.id);
                  goto(0);
                }}
              >
                {c.title} ·{" "}
                {
                  rows.filter(
                    (o) =>
                      o.channel === c.id && o.date >= start && o.date < end,
                  ).length
                }
              </button>
            ))}
          </div>
          <Refresh />
        </div>
        <div className="tools">
          {[1, 7, 30, 90, 365].map((d) => (
            <button
              key={d}
              className="tool"
              aria-pressed={range.to === today && duration === d * day}
              onClick={() => change(iso(now - (d - 1) * day), today)}
            >
              {d === 1 ? "Bugün" : d + " gün"}
            </button>
          ))}
        </div>
        <form
          key={range.from + range.to}
          className="flex flex-wrap items-center gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            change(String(form.get("from")), String(form.get("to")));
          }}
        >
          <label>
            Başlangıç
            <input
              type="date"
              required
              name="from"
              min="2000-01-01"
              max={today}
              defaultValue={range.from}
              onChange={(e) => {
                const field = e.currentTarget.form?.elements.namedItem("to");
                if (field instanceof HTMLInputElement)
                  field.min = e.currentTarget.value;
              }}
            />
          </label>
          <label>
            Bitiş
            <input
              type="date"
              required
              name="to"
              min={range.from}
              max={today}
              defaultValue={range.to}
            />
          </label>
          <button className="tool primary">Uygula</button>
        </form>
        <small>
          {date(start)} – {date(end - day)} · Türkiye saati · Önceki dönem{" "}
          {date(start - duration)} – {date(start - day)}
        </small>
        <small>
          {channel.id === "phone"
            ? "Telefon siparişlerinde tahsilat takip edilmez."
            : "Ciroya yalnızca onaylanmış ödemeler dahildir."}{" "}
          Tutarlar kargo dahil.
        </small>
      </article>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        {[
          [heading, money(total), "Önceki dönem " + money(past)],
          ["Sipariş", period.length, "Önceki dönem " + previous.length],
          [
            "Ortalama sepet",
            counted.length ? money(total / counted.length) : "—",
            counted.length + " sipariş üzerinden",
          ],
          [
            "Satılan ürün",
            lines.reduce((n, p) => n + p.qty, 0) + " adet",
            lines.length + " farklı ürün",
          ],
          ["Ürün tutarı", money(total - shipping), "Kargo hariç"],
          [
            "Kargo tutarı",
            money(shipping),
            counted.filter((o) => !o.fee).length + " ücretsiz gönderi",
          ],
          [
            "Tekrar eden müşteri",
            clients.size
              ? "%" + Math.round((100 * returning) / clients.size)
              : "—",
            clients.size
              ? returning +
                " / " +
                clients.size +
                " müşteri en az iki sipariş verdi"
              : "Üyelik kaydı bulunan sipariş yok",
          ],
          [
            "Paketleme süresi",
            packed.length
              ? (average >= 60 ? Math.floor(average / 60) + " sa " : "") +
                (average % 60) +
                " dk"
              : "—",
            packed.length + " siparişin alımdan paketlemeye ortalaması",
          ],
        ].map(([label, value, hint]) => (
          <article className="stat break-words" key={label}>
            {label}
            <strong>{value}</strong>
            <small>{hint}</small>
          </article>
        ))}
      </div>
      <RevenueChart
        key={file}
        start={start}
        end={end}
        counted={counted}
        heading={heading}
      />
      <article>
        <div className="line">
          <h2>Siparişler · {period.length}</h2>
          <button
            className="tool"
            disabled={!period.length}
            onClick={() =>
              download("siparisler-" + file, [
                [
                  "Sipariş",
                  "Tarih",
                  "Kanal",
                  "Durum",
                  "Ödeme",
                  "Teslimat",
                  "Ürün (TL)",
                  "Kargo (TL)",
                  "Toplam (TL)",
                  heading + " (TL)",
                ],
                ...period.map((o) => [
                  o.id,
                  new Date(o.date).toLocaleString("tr-TR", {
                    timeZone: "Europe/Istanbul",
                  }),
                  channel.title,
                  o.status,
                  o.payment,
                  o.delivery,
                  decimal(o.amount - o.fee),
                  decimal(o.fee),
                  decimal(o.amount),
                  decimal(o.counted ? o.amount : 0),
                ]),
              ])
            }
          >
            Sipariş CSV indir
          </button>
        </div>
        {period.length ? (
          <Table
            headers={["Sipariş", "Tarih", "Durum", "Ödeme", "Kargo", "Toplam"]}
            rows={period.slice(current * 10, current * 10 + 10).map((o) => [
              <Link
                key={o.id}
                className="underline"
                href={"/admin/siparisler?id=" + encodeURIComponent(o.id)}
              >
                #{o.id}
              </Link>,
              date(o.date),
              o.status,
              o.payment,
              money(o.fee),
              money(o.amount),
            ])}
          />
        ) : (
          <p>Bu dönemde sipariş yok.</p>
        )}
        {period.length > 10 && (
          <div className="tools">
            <button
              className="tool"
              disabled={!current}
              onClick={() => goto(current - 1)}
            >
              Önceki
            </button>
            {current + 1} / {Math.ceil(period.length / 10)}
            <button
              className="tool"
              disabled={(current + 1) * 10 >= period.length}
              onClick={() => goto(current + 1)}
            >
              Sonraki
            </button>
          </div>
        )}
      </article>
      <article>
        <div className="line">
          <h2>Ürün satışları</h2>
          <button
            className="tool"
            disabled={!lines.length}
            onClick={() =>
              download("urun-satislari-" + file, [
                ["Ürün", "Kategori", "Adet", "Tutar (TL)"],
                ...lines.map((p) => [
                  p.name,
                  p.category,
                  p.qty,
                  decimal(p.amount),
                ]),
              ])
            }
          >
            Satış CSV indir
          </button>
        </div>
        {lines.length ? (
          <Table
            headers={["Ürün", "Güncel kategori", "Adet", "Tutar"]}
            rows={lines.map((p) => [
              <Link
                key={p.id}
                className="underline"
                href={"/admin/urunler?id=" + encodeURIComponent(p.id)}
              >
                {p.name}
              </Link>,
              p.category,
              p.qty,
              money(p.amount),
            ])}
          />
        ) : (
          <p>Bu dönemde ürün satışı yok.</p>
        )}
      </article>
      <div className="fields">
        {Object.entries({
          "Kategoriye göre ürün tutarı": rank(
            lines.map((p) => [p.category, p.amount]),
            true,
          ),
          "Sipariş durumları": rank(period.map((o) => [o.status, 1])),
          "Haftanın günlerine göre sipariş": rank(
            period.map((o) => [
              new Date(o.date).toLocaleDateString("tr-TR", {
                weekday: "long",
                timeZone: "Europe/Istanbul",
              }),
              1,
            ]),
          ),
          "Teslimat biçimi": rank(period.map((o) => [o.delivery, 1])),
          "Sipariş yöntemine göre tutar": rank(
            counted.map((o) => [o.method, o.amount]),
            true,
          ),
          "Ödeme durumları": rank(period.map((o) => [o.payment, 1])),
        }).map(([label, content]) => (
          <article key={label}>
            <h2>{label}</h2>
            {content}
          </article>
        ))}
      </div>
      <article>
        <div className="line">
          <h2>Güncel stok uyarıları · {low.length}</h2>
          <button
            className="tool"
            onClick={() =>
              download("stok-" + today, [
                ["Ürün", "Kategori", "Fiyat (TL)", "Stok"],
                ...products.map((p) => [
                  p.name,
                  p.category,
                  decimal(p.priceKurus),
                  p.stock,
                ]),
              ])
            }
          >
            Tüm stokları CSV indir
          </button>
        </div>
        <small>Stok sayıları tarih filtresinden bağımsızdır.</small>
        {low.length ? (
          <Table
            headers={["Ürün", "Gramaj / paket", "Stok"]}
            rows={low.map((p) => [
              <Link
                key={p.id}
                className="underline"
                href={"/admin/urunler?id=" + encodeURIComponent(p.id)}
              >
                {p.name}
              </Link>,
              p.description,
              p.stock,
            ])}
          />
        ) : (
          <p>Stok uyarısı yok.</p>
        )}
      </article>
      <article>
        <div className="line">
          <h2>Gelen kutusu · {unread} okunmamış</h2>
          <Link href="/admin/mesajlar?filtre=okunmamis">Mesajları aç →</Link>
        </div>
        <small>
          {unread
            ? unread + " müşteri mesajı yanıt veya inceleme bekliyor."
            : "Okunmamış müşteri mesajı yok."}
        </small>
      </article>
    </>
  );
}

function RevenueChart({
  start,
  end,
  counted,
  heading,
}: {
  start: number;
  end: number;
  counted: Row[];
  heading: string;
}) {
  const [point, highlight] = useState<number | null>(null);
  const { series, unit } = timeline(start, end, counted);
  const peak = series.reduce((a, b) => (a.value >= b.value ? a : b));
  const selected = series.find((s) => s.start === point) ?? peak;
  return (
    <article>
      <div className="line">
        <h2>
          {heading} · {unit}
        </h2>
        {peak.value > 0 && (
          <span>
            {selected === peak ? "Zirve" : "Seçili dönem"} · {selected.label} ·{" "}
            {money(selected.value)}
          </span>
        )}
      </div>
      {peak.value > 0 ? (
        <>
          <div className="bars" onMouseLeave={() => highlight(null)}>
            {series.map((s) => (
              <button
                key={s.start}
                type="button"
                className="flex flex-1 items-end justify-center"
                aria-pressed={selected === s}
                onMouseEnter={() => highlight(s.start)}
                onFocus={() => highlight(s.start)}
                onClick={() => highlight(s.start)}
                aria-label={s.label + " · " + money(s.value)}
              >
                <span
                  className="bar"
                  style={{
                    background: selected === s ? "#efb64b" : undefined,
                    height: Math.max(1, (85 * s.value) / peak.value) + "%",
                  }}
                />
              </button>
            ))}
          </div>
          <div className="flex justify-between">
            <small>{date(start)}</small>
            <small>{date(end - day)}</small>
          </div>
          <details>
            <summary className="cursor-pointer py-2">Dönem dökümü</summary>
            <Table
              headers={["Tarih", heading]}
              rows={series.map((s) => [s.label, money(s.value)])}
            />
          </details>
        </>
      ) : (
        <p>Bu dönemde tutarı hesaplanacak sipariş yok.</p>
      )}
    </article>
  );
}

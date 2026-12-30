"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Icon from "./Icon";
import type getPerformance from "./Performance";

const currency = new Intl.NumberFormat("tr-TR", {
  currency: "TRY",
  style: "currency",
});
const money = (v: number) => currency.format(v / 100);
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
export function Refresh() {
  const router = useRouter();
  const [busy, start] = useTransition();
  return (
    <button
      className="badge inline-flex items-center gap-1"
      disabled={busy}
      onClick={() => start(() => router.refresh())}
    >
      <Icon name="refresh" />
      {busy ? "Yenileniyor…" : "Yenile"}
    </button>
  );
}
export default function Trends({
  periods,
}: {
  periods: Awaited<ReturnType<typeof getPerformance>>;
}) {
  const [index, set] = useState(1);
  const [channel, choose] = useState(() =>
    periods[1].groups.findIndex((g) => sum(g.orders) > 0),
  );
  const [metric, show] = useState(0);
  const { labels, range, groups, members } = periods[index];
  const active = Math.max(0, channel);
  const { orders, values, paid, top } = groups[active];
  const total = sum(values);
  const metrics = [
    {
      title: groups[active].title === "Telefon" ? "Sipariş tutarı" : "Ciro",
      icon: "payments",
      value: money(total),
      series: values,
    },
    {
      title: "Sipariş",
      icon: "shopping_bag",
      value: sum(orders),
      series: orders,
    },
    {
      title: "Yeni üye",
      icon: "person_add",
      value: sum(members),
      series: members,
    },
    {
      title: "Ortalama sepet",
      icon: "shopping_basket",
      value: paid ? money(total / paid) : "—",
      series: values.map((v, i) => v / (groups[active].paidCounts[i] || 1)),
    },
  ];
  const { title, series } = metrics[metric];
  const max = Math.max(...series);
  const display = (v: number) =>
    metric === 0 || metric === 3 ? money(v) : String(v);
  return (
    <section className="overview">
      <div className="line">
        <h2>Genel performans</h2>
        <div className="tabs" role="group" aria-label="Dönem">
          {periods.map(({ name }, i) => (
            <button
              key={name}
              aria-pressed={index === i}
              onClick={() => set(i)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="line">
        <div className="tabs" role="group" aria-label="Sipariş kaynağı">
          {groups.map((group, i) => (
            <button
              key={group.title}
              aria-pressed={active === i}
              onClick={() => choose(i)}
            >
              {group.title} · {sum(group.orders)}
            </button>
          ))}
        </div>
        <span>{range}</span>
      </div>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        {metrics.map(({ title, icon, value }, i) => (
          <button
            key={icon}
            className="stat text-left"
            aria-pressed={metric === i}
            onClick={() => show(i)}
          >
            <span className="flex items-center justify-between">
              {title}
              <Icon name={icon} />
            </span>
            <strong>{value}</strong>
          </button>
        ))}
      </div>
      <p className="mt-3 text-xs text-[#745f52]">
        {groups[active].title === "Telefon" &&
          "Telefon siparişlerinde tahsilat takip edilmez. "}
        Tutarlar kargo dahil. Yeni üye sayısı tüm mağazayı kapsar.
      </p>
      <div className="grid xl:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)] gap-4 mt-4">
        <article className="min-w-0">
          <div className="line">
            <h2>{title}</h2>
            <small>{metric === 2 ? "Tüm mağaza" : groups[active].title}</small>
          </div>
          {max > 0 ? (
            <div className="bars">
              {series.map((v, i) => (
                <div key={i}>
                  <div
                    className="bar"
                    tabIndex={0}
                    aria-label={labels[i] + " · " + display(v)}
                    style={{ height: Math.max(1, (v / max) * 87) + "%" }}
                  >
                    <span>{display(v)}</span>
                  </div>
                  <small>{labels[i]}</small>
                </div>
              ))}
            </div>
          ) : (
            <p className="hint">
              Bu dönemde {title.toLocaleLowerCase("tr")} verisi yok.
            </p>
          )}
        </article>
        <article>
          <div className="line">
            <h2>
              {groups[active].title !== "Telefon"
                ? "En çok satanlar"
                : "En çok sipariş edilenler"}
            </h2>
            <Link href="/admin/urunler">Ürünler →</Link>
          </div>
          {top.length ? (
            top.map(({ id, name, quantity }) => (
              <Link
                key={id}
                className="flex justify-between gap-3 py-3 border-b border-[#eee5db] last:border-0 hover:underline"
                href={"/admin/urunler?id=" + encodeURIComponent(id)}
              >
                {name}
                <b className="whitespace-nowrap">{quantity} adet</b>
              </Link>
            ))
          ) : (
            <p>Bu dönemde ürün satışı yok.</p>
          )}
        </article>
      </div>
    </section>
  );
}

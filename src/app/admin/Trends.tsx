"use client";
import { useState } from "react";
import Icon from "./Icon";
const money = (v: number) =>
  new Intl.NumberFormat("tr-TR", { currency: "TRY", style: "currency" }).format(
    v / 100,
  );
export default function Trends({
  periods,
}: {
  periods: {
    name: string;
    labels: string[];
    values: number[];
    orders: number;
    customers: number;
    paid: number;
  }[];
}) {
  const [index, set] = useState(1);
  const { labels, values, orders, customers, paid } = periods[index],
    total = values.reduce((a, b) => a + b, 0);
  return (
    <section>
      <div className="line">
        <h2>Genel performans</h2>
        <div className="tabs">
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
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        {[
          ["Ciro", money(total), "payments"],
          ["Sipariş", orders, "shopping_bag"],
          ["Yeni müşteri", customers, "person_add"],
          [
            "Ortalama sepet",
            paid ? money(total / paid) : "—",
            "shopping_basket",
          ],
        ].map(([title, value, icon]) => (
          <article key={title} className="stat">
            <div className="flex items-center justify-between">
              {title}
              <Icon name={String(icon)} />
            </div>
            <strong>{value}</strong>
          </article>
        ))}
      </div>
      <article className="mt-4">
        <div className="line">
          <h2>Ciro</h2>
          <span>
            {labels[0]} – {labels.at(-1)}
          </span>
        </div>
        {paid ? (
          <div className="bars">
            {values.map((v, i) => (
              <div key={i}>
                <div
                  className="bar"
                  tabIndex={0}
                  aria-label={labels[i] + " · " + money(v)}
                  style={{ height: (v / Math.max(1, ...values)) * 90 + "%" }}
                >
                  <span>{money(v)}</span>
                </div>
                <small>{labels[i]}</small>
              </div>
            ))}
          </div>
        ) : (
          <p className="hint">Bu dönemde ödenmiş sipariş yok.</p>
        )}
      </article>
    </section>
  );
}

"use client";
import Link from "next/link";
import { advanceOrder } from "./order-actions";
import { useActionState } from "react";
import type { Sale } from "./data";
import { productionStages } from "@/lib/order";
export function Notice({
  children,
  partial = false,
}: {
  children: React.ReactNode;
  partial?: boolean;
}) {
  return (
    <div role="note" className="notice">
      <b>{partial ? "Kısmi bağlantı" : "Önizleme · API bağlantısı yok"}</b>
      <p>{children}</p>
    </div>
  );
}
export function Stats({ values }: { values: Record<string, number | string> }) {
  return (
    <div className="metrics">
      {Object.entries(values).map(([name, value]) => (
        <article className="stat" key={name}>
          {name}
          <strong>{value}</strong>
        </article>
      ))}
    </div>
  );
}
const columns = productionStages;
type Ticket = Pick<
  Sale,
  | "id"
  | "name"
  | "method"
  | "isTest"
  | "delivery"
  | "note"
  | "day"
  | "time"
  | "status"
> & { items: { name: string; qty: number }[] };
function ProductionAction({
  ticket,
  stage,
}: {
  ticket: Ticket;
  stage: number;
}) {
  const [error, submit, busy] = useActionState(advanceOrder, "");
  if (stage === columns.length - 1)
    return (
      <Link
        className="tool primary"
        href={"/admin/siparisler?id=" + encodeURIComponent(ticket.id)}
      >
        Kargo işlemleri ↗
      </Link>
    );
  return (
    <form action={submit}>
      <input type="hidden" name="number" value={ticket.id} />
      <input type="hidden" name="status" value={ticket.status} />
      <button className="tool primary" disabled={busy}>
        {busy
          ? "Kaydediliyor…"
          : stage === 0
            ? "Hazırlığa al"
            : "Paketlendi olarak işaretle"}
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
export function Board({ tickets: rows }: { tickets: Ticket[] }) {
  return (
    <>
      <div className="tools">
        <span>En eski siparişler önce gösterilir.</span>
        <button className="tool ml-auto" onClick={() => window.print()}>
          Yazdır
        </button>
      </div>
      <Stats
        values={{
          "Hattaki sipariş": rows.length,
          "Hazırlanacak adet": rows
            .filter((t) => t.status !== columns[2])
            .reduce((n, t) => n + t.items.reduce((a, i) => a + i.qty, 0), 0),
          Paketlendi: rows.filter((t) => t.status === columns[2]).length,
        }}
      />
      <div className="lanes">
        {columns.map((title, i) => {
          const group = rows.filter((t) => t.status === title);
          return (
            <section key={title}>
              <div className="line">
                <b>{title}</b>
                <span className="badge">{group.length}</span>
              </div>
              {group.length === 0 && (
                <small>
                  {
                    [
                      "Alınan siparişler burada görünür.",
                      "Hazırlığa alınan ürün yok.",
                      "Kargoya verilmeyi bekleyen paket yok.",
                    ][i]
                  }
                </small>
              )}
              {group.map((t) => (
                <article key={t.id}>
                  <Link
                    className="underline"
                    href={"/admin/siparisler?id=" + encodeURIComponent(t.id)}
                  >
                    #{t.id} ↗
                  </Link>{" "}
                  {t.method === "Telefon" && (
                    <span className="badge">Telefon</span>
                  )}
                  {t.isTest && <span className="badge">Test</span>}
                  <small>
                    {t.name} · {t.day} {t.time}
                  </small>
                  <p className="my-3 font-semibold">{t.delivery}</p>
                  {t.items.map((p, j) => (
                    <p key={j}>
                      {p.qty} × {p.name}
                    </p>
                  ))}
                  {t.note && <p className="order-note my-3">{t.note}</p>}
                  <ProductionAction ticket={t} stage={i} />
                </article>
              ))}
            </section>
          );
        })}
      </div>
    </>
  );
}

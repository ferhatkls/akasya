"use client";
import Link from "next/link";
import { advanceOrder } from "./order-actions";
import { useActionState, useState } from "react";
import type { Sale } from "./data";
import { productionStages } from "@/lib/order";
import { money } from "./sales";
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
        <button className="tool" onClick={() => window.print()}>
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

                      "Teslim bekleyen sipariş yok.",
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
const statuses = [
  "Değerlendiriliyor",
  "Onaylandı",
  "Reddedildi",
  "Ücret İadesi Yapıldı",
];
const requests = [
  "Pasta kutusu hasarlı",
  "Siparişimde bir paket eksik",
  "Farklı ürün teslim edildi",
  "Sipariş iki kez alındı",
].map((reason, i) => ({
  reason,
  id: "ÖR-" + (58 - i),
  customer: ["Ada K.", "Ela B.", "Can S.", "Ali D."][i],
  item: [
    "1 × Kayısılı pasta · 6 kişilik",
    "1 × Simit · 4’lü paket",
    "1 × Su böreği · 500 g",
    "2 × Köy ekmeği · 850 g",
  ][i],
  amount: [680, 80, 240, 190][i],
  status: statuses[i],
  note: [
    "",
    "Talebiniz onaylandı.",
    "Sipariş içeriği kontrol edildi.",
    "İade kaydı oluşturuldu.",
  ][i],
}));
export function Returns() {
  const [rows, set] = useState(requests),
    [status, filter] = useState(""),
    [done, mark] = useState("");
  const list = rows.filter((r) => !status || r.status === status);
  return (
    <>
      <Notice>
        Örnek talepler gösteriliyor. Durum ve notlar yalnızca bu ekranda
        değişir. Para iadesi yapılmaz ve müşteriye mesaj gönderilmez.
      </Notice>
      <div className="tools">
        {["", ...statuses].map((s) => (
          <button
            className="tool"
            key={s}
            aria-pressed={s === status}
            onClick={() => filter(s)}
          >
            {s || "Tümü"} · {rows.filter((r) => !s || s === r.status).length}
          </button>
        ))}
      </div>
      {done && <p role="status">{done} önizlemesi güncellendi.</p>}
      {!list.length && <article>Bu durumda iade talebi yok.</article>}
      {list.map((r) => (
        <article key={r.id}>
          <div className="line">
            <b>
              #{r.id} · {r.customer}
            </b>
            <span className="badge">{r.status}</span>
          </div>
          <p>
            {r.item} · {money(r.amount)}
          </p>
          <p className="my-2">
            <b>Sebep</b> · {r.reason}
          </p>
          <form
            className="fields"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              set(
                rows.map((x) =>
                  x === r
                    ? {
                        ...r,
                        status: String(f.get("status")),
                        note: String(f.get("note")),
                      }
                    : x,
                ),
              );
              mark(r.id);
            }}
          >
            <label>
              Durum
              <select name="status" defaultValue={r.status}>
                {statuses.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              Müşteriye görünen not
              <input name="note" defaultValue={r.note} />
            </label>
            <button className="tool primary justify-self-start">
              Önizlemeye kaydet
            </button>
          </form>
        </article>
      ))}
    </>
  );
}

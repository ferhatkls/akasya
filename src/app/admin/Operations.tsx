"use client";
import Link from "next/link";
import { useState } from "react";
import type { Sale } from "./data";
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
const columns = ["Onaylandı", "Hazırlanıyor", "Paketleniyor", "Hazır"];
type Ticket = Pick<
  Sale,
  "id" | "name" | "slot" | "delivery" | "note" | "day" | "time" | "status"
> & { items: { name: string; qty: number }[] };
const examples: Ticket[] = [
  "Poğaça",
  "Ekşi mayalı ekmek",
  "Su böreği",
  "Fıstıklı pasta",
].map((name, i) => ({
  id: "ÖR-" + (24 - i),
  name: ["Ada K.", "Ela B.", "Can S.", "Ali D."][i],
  day: "Bugün",
  time: "08:1" + i,
  slot: ["12:00", "11:30", "11:00", "10:30"][i],
  delivery: i % 2 ? "Kurye" : "Şubeden teslim",
  note: [
    "İki ayrı paket",
    "Dilimlensin",
    "500 g paket",
    "Pasta yazısı: İyi ki doğdun!",
  ][i],
  status: columns[i],
  items: [{ name, qty: [8, 2, 3, 1][i] }],
}));
export function Board({ tickets }: { tickets: Ticket[] }) {
  const [demo, set] = useState(false),
    [changes, move] = useState<Record<string, number>>({}),
    [delivery, filter] = useState("");
  const rows = (demo ? examples : tickets)
    .filter((t) => !delivery || t.delivery === delivery)
    .map((t) => ({ ...t, stage: changes[t.id] ?? columns.indexOf(t.status) }))
    .filter((t) => t.stage >= 0)
    .sort((a, b) => a.slot.localeCompare(b.slot));
  return (
    <>
      <Notice partial>
        Aktif siparişler Supabase’den okunur. Aşama değişiklikleri ve teslim
        işlemi bağlı değil. Örnek pano mağaza verilerini değiştirmez.
      </Notice>
      <div className="tools">
        {[false, true].map((d) => (
          <button
            key={String(d)}
            className="tool"
            aria-pressed={demo === d}
            onClick={() => {
              set(d);
              move({});
            }}
          >
            {d ? "Örnek pano" : "Üretim kuyruğu"}
          </button>
        ))}
        <select
          aria-label="Teslimat"
          value={delivery}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">Tüm teslimatlar</option>
          <option>Şubeden teslim</option>
          <option>Kurye</option>
        </select>
        {demo && (
          <button className="tool" onClick={() => move({})}>
            Sıfırla
          </button>
        )}
        <button className="tool" onClick={() => window.print()}>
          Yazdır
        </button>
      </div>
      <Stats
        values={{
          "Hattaki sipariş": rows.length,
          "Hazırlanacak adet": rows
            .filter((t) => t.stage < 2)
            .reduce((n, t) => n + t.items.reduce((a, i) => a + i.qty, 0), 0),
          Paketleniyor: rows.filter((t) => t.stage === 2).length,
          "Teslime hazır": rows.filter((t) => t.stage === 3).length,
        }}
      />
      <div className="lanes">
        {columns.map((title, i) => {
          const group = rows.filter((t) => t.stage === i);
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
                      "Onaylanan siparişler burada görünür.",
                      "Hazırlığa alınan ürün yok.",
                      "Paket bekleyen ürün yok.",
                      "Teslim bekleyen sipariş yok.",
                    ][i]
                  }
                </small>
              )}
              {group.map((t) => (
                <article key={t.id}>
                  {demo ? (
                    <b>#{t.id}</b>
                  ) : (
                    <Link
                      className="underline"
                      href={"/admin/siparisler?id=" + encodeURIComponent(t.id)}
                    >
                      #{t.id} ↗
                    </Link>
                  )}
                  <small>
                    {t.name} · {t.day} {t.time}
                  </small>
                  <p className="my-3 font-semibold">
                    {t.slot} · {t.delivery}
                  </p>
                  {t.items.map((p, j) => (
                    <p key={j}>
                      {p.qty} × {p.name}
                    </p>
                  ))}
                  {t.note && <p className="order-note my-3">{t.note}</p>}
                  {demo && i < 3 ? (
                    <button
                      className="tool primary"
                      onClick={() => move({ ...changes, [t.id]: i + 1 })}
                    >
                      {["Hazırlığa al", "Paketlemeye al", "Hazır işaretle"][i]}
                    </button>
                  ) : (
                    <button disabled className="tool">
                      {i === 3
                        ? t.delivery === "Kurye"
                          ? "Kuryeye ver"
                          : "Teslim et"
                        : columns[i + 1]}
                    </button>
                  )}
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
  customer: examples[i].name,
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

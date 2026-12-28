"use client";
import { useState } from "react";
import { Notice, Stats } from "./Operations";
import { money } from "./sales";
const kinds = ["Yüzde indirim", "Sabit tutar (TL)", "Ücretsiz kargo"];
const sample = [
  {
    code: "FIRIN10",
    type: kinds[0],
    amount: 10,
    min: 250,
    max: 100,
    used: 12,
    each: 1,
    from: "",
    to: "",
    category: "",
    description: "İlk alışverişe özel",
    active: true,
  },
  {
    code: "TESLIM",
    type: kinds[2],
    amount: 0,
    min: 500,
    max: 0,
    used: 0,
    each: 0,
    from: "",
    to: "",
    category: "",
    description: "Kurye teslimatı",
    active: false,
  },
];
function CouponForm({
  initial,
  onSave,
  categories,
}: {
  initial: (typeof sample)[number];
  onSave: (v: (typeof sample)[number]) => void;
  categories: string[];
}) {
  const [type, set] = useState(initial.type);
  return (
    <form
      className="fields mt-4"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget),
          str = (key: string) => String(data.get(key) ?? "").trim();
        onSave({
          code: str("code").toUpperCase(),
          type,
          amount: Number(str("amount")),
          min: Number(str("min")),
          max: Number(str("max")),
          each: Number(str("each")),
          used: initial.used,
          from: str("from"),
          to: str("to"),
          category: str("category"),
          description: str("description"),
          active: data.has("active"),
        });
      }}
    >
      <label>
        Kod *<input name="code" required defaultValue={initial.code} />
      </label>
      <label>
        Tür
        <select value={type} onChange={(e) => set(e.target.value)}>
          {kinds.map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
      </label>
      <label>
        Değer (% veya TL)
        <input
          type="number"
          min="0.01"
          required
          disabled={type === kinds[2]}
          max={type === kinds[0] ? 100 : undefined}
          step=".01"
          name="amount"
          defaultValue={initial.amount || ""}
        />
      </label>
      <label>
        Asgari sepet (TL)
        <input
          type="number"
          min="0"
          step=".01"
          name="min"
          defaultValue={initial.min}
        />
      </label>
      <label>
        Toplam kullanım sınırı
        <input
          type="number"
          min={initial.used}
          name="max"
          placeholder="Sınırsız"
          defaultValue={initial.max || ""}
        />
      </label>
      <label>
        Kişi başı sınır
        <input
          type="number"
          min="1"
          name="each"
          placeholder="Sınırsız"
          defaultValue={initial.each || ""}
        />
      </label>
      <label>
        Başlangıç
        <input type="date" name="from" defaultValue={initial.from} />
      </label>
      <label>
        Bitiş
        <input type="date" name="to" defaultValue={initial.to} />
      </label>
      <label>
        Sadece kategori
        <select name="category" defaultValue={initial.category}>
          <option value="">Tümü</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label>
        Açıklama
        <input name="description" defaultValue={initial.description} />
      </label>
      <label>
        <input type="checkbox" name="active" defaultChecked={initial.active} />{" "}
        Aktif
      </label>
      <button className="tool primary justify-self-end">
        {initial.code ? "Kaydet" : "Kupon oluştur"}
      </button>
    </form>
  );
}
export function Coupons({ categories }: { categories: string[] }) {
  const [rows, set] = useState(sample),
    [msg, notify] = useState("");
  return (
    <>
      <Notice>
        Kategori listesi mağazadan geliyor. Kupon API’si bağlı değil. Örnek
        kuponlar bu sayfada düzenlenir, sepette indirim uygulanmaz.
      </Notice>
      <Stats
        values={{
          Kupon: rows.length,
          Aktif: rows.filter((x) => x.active).length,
          Pasif: rows.filter((x) => !x.active).length,
          Kullanım: rows.reduce((n, x) => n + x.used, 0),
        }}
      />
      {msg && <p role="status">{msg}</p>}
      {[null, ...rows].map((r, i) => (
        <article key={r?.code ?? "new"}>
          <details open={i === 0}>
            <summary className="cursor-pointer">
              {r ? (
                <>
                  <b>{r.code}</b> ·{" "}
                  {r.type === kinds[0]
                    ? "%" + r.amount
                    : r.type === kinds[1]
                      ? money(r.amount)
                      : r.type}{" "}
                  · {r.used}/{r.max || "∞"} kullanım {r.to && " · " + r.to}{" "}
                  <span className="badge">{r.active ? "Aktif" : "Pasif"}</span>
                </>
              ) : (
                <b>+ Yeni kupon</b>
              )}
            </summary>
            <CouponForm
              key={r?.code ?? rows.length}
              categories={categories}
              initial={
                r ?? {
                  ...sample[1],
                  type: kinds[0],
                  code: "",
                  min: 0,
                  description: "",
                  active: true,
                }
              }
              onSave={(v) => {
                if (!v.code || rows.some((x) => x !== r && x.code === v.code))
                  return notify("Benzersiz bir kupon kodu girin.");
                if (v.from && v.to && v.to < v.from)
                  return notify("Bitiş tarihi başlangıçtan önce olamaz.");
                set(r ? rows.map((x) => (x === r ? v : x)) : [v, ...rows]);
                notify(v.code + " önizlemeye kaydedildi.");
              }}
            />
            {r && (
              <button
                className="underline text-red-800"
                onClick={() => {
                  set(rows.filter((x) => x !== r));
                  notify(r.code + " önizlemeden silindi.");
                }}
              >
                Sil
              </button>
            )}
          </details>
        </article>
      ))}
    </>
  );
}
const cards = [
  {
    code: "ORMAN",
    total: 500,
    left: 260,
    name: "Ada K.",
    email: "ada@example.test",
    note: "Doğum günün kutlu olsun!",
    end: "",
    active: true,
  },
  {
    code: "BAHAR",
    total: 250,
    left: 0,
    name: "Ali D.",
    email: "ali@example.test",
    note: "",
    end: "",
    active: false,
  },
];
export function Gifts() {
  const [rows, set] = useState(cards),
    [msg, notify] = useState("");
  return (
    <>
      <Notice>
        Hediye çeki API’si ve e-posta gönderimi bağlı değil. Örnek bakiyeler ve
        yeni çekler yalnızca bu önizlemede görünür. Gerçek alıcı bilgisi
        girmeyin.
      </Notice>
      <Stats
        values={{
          "Toplam çek": rows.length,
          Aktif: rows.filter((x) => x.active).length,
          "Toplam tutar": money(rows.reduce((a, x) => a + x.total, 0)),
          "Kalan bakiye": money(rows.reduce((a, x) => a + x.left, 0)),
        }}
      />
      <article>
        <h2>Yeni hediye çeki</h2>
        <form
          className="fields"
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget,
              data = new FormData(form),
              get = (k: string) => String(data.get(k)).trim(),
              code =
                get("code").toUpperCase() ||
                "AK-" + crypto.randomUUID().slice(0, 8).toUpperCase(),
              total = Number(get("amount"));
            if (rows.some((c) => c.code === code))
              return notify("Bu kod kullanılıyor.");
            set([
              {
                code,
                total,
                left: total,
                name: get("name"),
                email: get("email"),
                note: get("note"),
                end: get("end"),
                active: true,
              },
              ...rows,
            ]);
            form.reset();
            notify(code + " önizlemede oluşturuldu.");
          }}
        >
          <label>
            Tutar (TL) *
            <input type="number" min=".01" step=".01" required name="amount" />
          </label>
          <label>
            Kod
            <input name="code" placeholder="Boşsa otomatik oluşturulur" />
          </label>
          <label>
            Son kullanma
            <input type="date" name="end" />
          </label>
          <label>
            Alıcı adı
            <input name="name" />
          </label>
          <label>
            Alıcı e-posta
            <input type="email" name="email" />
          </label>
          <label>
            Mesaj
            <textarea name="note" />
          </label>
          <button className="tool primary justify-self-start">Oluştur</button>
        </form>
        <p role="status">{msg}</p>
      </article>
      <article>
        <h2>Hediye çekleri</h2>
        {rows.map((r) => (
          <div className="entry" key={r.code}>
            <div className="grow">
              <b>{r.code}</b> · {r.active ? "Aktif" : "Pasif"}
              <small>
                {r.name} {r.email} · {r.end || "Süresiz"}
              </small>
              {r.note}
            </div>
            <span>
              Tutar {money(r.total)}
              <small>Kalan {money(r.left)}</small>
            </span>
            <button
              className="tool"
              onClick={() =>
                set(
                  rows.map((x) => (x === r ? { ...r, active: !r.active } : x)),
                )
              }
            >
              {r.active ? "Pasifleştir" : "Aktifleştir"}
            </button>
          </div>
        ))}
      </article>
    </>
  );
}

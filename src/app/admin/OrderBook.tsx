"use client";
import { useState, useEffect, useRef } from "react";
import { methods, money, stages } from "./sales";
import type { Product } from "@/types/product";
import type { Sale } from "./data";
import Icon from "./Icon";

function Sheet({
  close,
  children,
}: {
  close: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} onCancel={close} className="sheet">
      <div className="line">
        <b>Akasya • Sipariş önizlemesi</b>
        <button className="tool" onClick={close} aria-label="Kapat">
          <Icon name="close" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
function Draft({ products }: { products: Product[] }) {
  const [qty, set] = useState(products.map(() => 0));
  return (
    <>
      <h2>Elle sipariş</h2>
      <p className="hint">Deneme sepeti · Sipariş oluşturulmaz.</p>
      <div className="tools my-4">
        <select aria-label="Teslimat">
          <option>Şubeden teslim</option>
          <option>Kurye</option>
        </select>
        <select aria-label="Ödeme">
          {methods.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
      </div>
      {products.map((p, i) => (
        <div className="flex items-center gap-3 border-b py-2" key={p.name}>
          <img src={p.image} alt="" className="thumb" />
          <span className="flex-1">
            {p.name}
            <small>{p.price}</small>
          </span>
          <input
            type="number"
            min={0}
            max={99}
            aria-label={p.name}
            value={qty[i]}
            className="w-20"
            onChange={(e) =>
              set(
                qty.map((n, j) =>
                  j === i
                    ? Math.min(
                        99,
                        Math.max(0, Math.floor(Number(e.target.value))),
                      )
                    : n,
                ),
              )
            }
          />
        </div>
      ))}
      <h2 className="mt-4">
        Ürün toplamı ·{" "}
        {money(
          qty.reduce(
            (sum, n, i) => sum + (products[i].priceKurus * n) / 100,
            0,
          ),
        )}
      </h2>
    </>
  );
}
function Detail({ o }: { o: Sale }) {
  const flow = stages
    .slice(0, -1)
    .filter((s) => s !== "Yolda" || o.delivery === "Kurye");
  return (
    <>
      <div className="line">
        <h1>#{o.id}</h1>
        <button className="tool" onClick={() => window.print()}>
          Yazdır
        </button>
      </div>
      <div className="flex gap-2 flex-wrap mb-4">
        {(o.status === "İptal" ? ["Yeni", "İptal"] : flow).map((s) => (
          <span
            key={s}
            className="status"
            data-state={s === o.status ? "Yeni" : ""}
          >
            {s}
          </span>
        ))}
      </div>
      <article>
        <h2>Ürünler</h2>
        {o.items.map((p) => (
          <div key={p.name} className="flex gap-3 items-center py-3 border-b">
            <img className="thumb" src={p.image} alt="" />
            <div className="flex-1">
              {p.name}
              <small>{p.description}</small>
              <small>
                {p.qty} × {p.price}
              </small>
            </div>
            <b>{money(p.amount)}</b>
          </div>
        ))}
        <div className="mt-3 text-right">
          Ara toplam {money(o.subtotal)} · Teslimat {money(o.fee)}
          <h2>Toplam {money(o.total)}</h2>
        </div>
      </article>
      {o.note && (
        <div className="my-3 bg-orange-50 p-4 rounded-xl">
          <b>Sipariş notu</b>
          <p>{o.note}</p>
        </div>
      )}
      <div className="grid sm:grid-cols-2 gap-3 my-3">
        <article>
          <h2>Müşteri ve teslimat</h2>
          <p>{o.name}</p>
          <p>{o.phone}</p>
          <p>{o.email}</p>
          <hr className="my-2" />
          <b>
            {o.day} · {o.slot}
          </b>
          <p>
            {o.branch} · {o.delivery}
          </p>
          <p>{o.address}</p>
        </article>
        <article>
          <h2>Fatura ve ödeme</h2>
          <p>Bireysel · {o.name}</p>
          <p>
            {o.method} · {o.payment}
          </p>
          <hr className="my-2" />
          <h2>Geçmiş</h2>
          <p>
            {o.day} {o.time} · Sipariş alındı
          </p>
          <p>Son durum · {o.status}</p>
        </article>
      </div>
      <article className="no-print">
        <h2>Durum ve dahili not</h2>
        <p className="hint">
          Yalnızca önizleme. Kapatınca değişiklikler silinir.
        </p>
        <select
          className="my-2"
          aria-label="Durum taslağı"
          defaultValue={o.status}
        >
          {[...flow, "İptal"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <textarea
          aria-label="Dahili not"
          className="w-full"
          placeholder="Sadece ekibin göreceği not…"
        />
      </article>
    </>
  );
}
export default function OrderBook({
  products,
  sales,

  initial = "",
}: {
  products: Product[];
  sales: Sale[];

  initial?: string;
}) {
  const [selected, select] = useState<Sale | "new" | undefined>(
    sales.find((o) => o.id === initial),
  );
  const [status, filter] = useState(""),
    [q, query] = useState(""),
    [method, pay] = useState(""),
    [delivery, ship] = useState("");
  const source = sales;
  const paid = sales.filter((o) => o.payment === "Ödendi");
  const rows = source.filter(
    (o) =>
      (!status || o.status === status) &&
      (!method || o.method === method) &&
      (!delivery || o.delivery === delivery) &&
      (
        "#" +
        [o.id, o.name, o.phone, o.email, ...o.items.map((p) => p.name)].join(
          " ",
        )
      )
        .replaceAll(" ", "")
        .toLocaleLowerCase("tr")
        .includes(q.trim().replaceAll(" ", "").toLocaleLowerCase("tr")),
  );
  const csv = [
    [
      "Sipariş",
      "Müşteri",
      "Şube",
      "Teslim",
      "Saat",
      "Tutar",
      "Yöntem",
      "Ödeme",
      "Durum",
    ],
    ...rows.map((o) => [
      o.id,
      o.name,
      o.branch,
      o.delivery,
      o.slot,
      o.total,
      o.method,
      o.payment,
      o.status,
    ]),
  ]
    .map((r) =>
      r.map((v) => JSON.stringify(String(v).replace(/^[=+@-]/, ""))).join(";"),
    )
    .join("\r\n");
  return (
    <div className="book">
      <div className="tools mb-4">
        {
          <button className="tool primary" onClick={() => select("new")}>
            + Elle sipariş
          </button>
        }
        <button
          className="tool"
          disabled={!rows.length}
          onClick={() => window.print()}
        >
          <Icon name="print" />
          Hazırlık listesi
        </button>
        <a
          className="tool"
          download="akasya-siparisler.csv"
          href={
            "data:text/csv;charset=utf-8," + encodeURIComponent("\uFEFF" + csv)
          }
        >
          <Icon name="download" />
          CSV indir
        </a>
      </div>
      {
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 mb-5">
          {[
            [
              "Ödenen tutar",
              money(paid.reduce((a, o) => a + o.total, 0)),
              paid.length + " sipariş",
              "payments",
            ],
            [
              "Hazırlanacak",
              sales.filter((o) => stages.slice(0, 3).includes(o.status)).length,
              "Yeni, onaylı ve üretimde",
              "bakery_dining",
            ],
            [
              "Ödeme bekleyen",
              sales.filter((o) => o.payment === "Bekliyor").length,
              "Havale veya teslimde",
              "schedule",
            ],
            [
              "Yolda",
              sales.filter((o) => o.status === "Yolda").length,
              "Kuryeye teslim edildi",
              "local_shipping",
            ],
          ].map(([title, value, note, icon]) => (
            <article className="stat" key={title}>
              <div className="flex justify-between">
                {title}
                <Icon name={String(icon)} />
              </div>
              <strong>{value}</strong>
              <small>{note}</small>
            </article>
          ))}
        </div>
      }
      <div className="tools mb-3">
        {["", ...stages].map((s) => (
          <button
            key={s}
            className="tool"
            aria-pressed={status === s}
            onClick={() => filter(s)}
          >
            {s || "Tümü"} · {source.filter((o) => !s || o.status === s).length}
          </button>
        ))}
      </div>
      <div className="tools">
        <input
          type="search"
          className="flex-1 min-w-0 basis-60"
          aria-label="Sipariş ara"
          value={q}
          onChange={(e) => query(e.target.value)}
          placeholder="No, müşteri, telefon, e-posta, ürün…"
        />
        {[
          { name: "Tüm ödemeler", options: methods, value: method, set: pay },
          {
            name: "Tüm teslimatlar",
            options: ["Kurye", "Şubeden teslim"],
            value: delivery,
            set: ship,
          },
        ].map((f) => (
          <select
            aria-label={f.name}
            key={f.name}
            value={f.value}
            onChange={(e) => f.set(e.target.value)}
          >
            <option value="">{f.name}</option>
            {f.options.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        ))}
        {(status || q || method || delivery) && (
          <button
            className="tool"
            onClick={() => {
              filter("");
              query("");
              pay("");
              ship("");
            }}
          >
            Temizle
          </button>
        )}
      </div>
      <p className="hint my-4">
        {rows.length
          ? rows.length + " sipariş · Ayrıntılar için siparişi seçin"
          : "Sipariş bulunamadı. Filtreleri temizleyin."}
      </p>
      {rows.map((o) => (
        <button className="order" key={o.id} onClick={() => select(o)}>
          <span>
            <b>#{o.id}</b>
            <small>
              {o.day} · {o.time}
            </small>
            {o.name}
          </span>
          <span className="flex items-center gap-3">
            <span className="flex shrink-0 -space-x-4">
              {o.items.map((p) => (
                <img className="thumb" key={p.name} src={p.image} alt="" />
              ))}
            </span>
            <span>
              {o.items.map((p) => (
                <span key={p.name} className="block">
                  {p.qty} × {p.name}
                </span>
              ))}
              <small>
                {o.items.reduce((n, i) => n + i.qty, 0)} adet · {o.items.length}{" "}
                kalem
              </small>
            </span>
          </span>
          <span>
            <b>{o.slot}</b>
            <small>
              {o.branch} · {o.delivery}
            </small>
          </span>
          <span>
            <b>{money(o.total)}</b>
            <small>{o.method}</small>
          </span>
          <span className="flex flex-wrap gap-1">
            <span className="status" data-state={o.status}>
              {o.status}
            </span>
            <span className="status" data-state={o.payment}>
              {o.payment}
            </span>
          </span>
          <Icon name="chevron_right" />
          {o.note && <span className="order-note">{"✎ " + o.note}</span>}
        </button>
      ))}
      {selected && (
        <Sheet close={() => select(undefined)}>
          {selected === "new" ? (
            <Draft products={products} />
          ) : (
            <Detail o={selected} />
          )}
        </Sheet>
      )}
    </div>
  );
}

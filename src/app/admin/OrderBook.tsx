"use client";
import { useConfirmation } from "@/components/ui/NoticeProvider";
import { advanceOrder, cancelOrder, updateTracking } from "./order-actions";
import { useActionState, useState, useEffect, useRef } from "react";
import PhoneOrder from "./PhoneOrder";
import {
  allOrderStages,
  cancelledStage,
  dhlTracking,
  type ShippingRules,
  carrier,
  paymentStates,
  productionStages,
  actionablePayments,
} from "@/lib/order";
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
    <dialog
      ref={ref}
      onCancel={close}
      className="sheet"
      aria-label="Sipariş detayı"
    >
      <div className="line">
        <b>Akasya • Sipariş</b>
        <button className="tool" onClick={close} aria-label="Kapat">
          <Icon name="close" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
function Detail({ o }: { o: Sale }) {
  const ask = useConfirmation();
  const [error, submit, pending] = useActionState(advanceOrder, "");
  const [cancelError, submitCancel, cancelling] = useActionState(
    cancelOrder,
    "",
  );
  const [trackMsg, submitTrack, savingTrack] = useActionState(
    updateTracking,
    "",
  );
  const stageIndex = stages.findIndex((s) => s === o.status);
  const next = stageIndex >= 0 ? stages[stageIndex + 1] : undefined;
  const cancellable = productionStages.some((s) => s === o.status);
  const shipped = o.status === stages[3] || o.status === stages[4];
  const restoresStock = actionablePayments.some((p) => p === o.payment);

  return (
    <>
      <div className="line">
        <h1>#{o.id}</h1>
        <button className="tool" onClick={() => window.print()}>
          Yazdır
        </button>
      </div>
      <div className="flex gap-2 flex-wrap mb-4">
        {(o.status === cancelledStage
          ? [stages[0], cancelledStage]
          : stages
        ).map((s) => (
          <span
            key={s}
            className="status"
            data-state={
              s === o.status
                ? s === cancelledStage
                  ? cancelledStage
                  : "Yeni"
                : ""
            }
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
            {o.day} · {o.time}
          </b>
          <p>{o.delivery}</p>
          <p>{o.address}</p>
          {o.trackingNumber && <p>DHL takip numarası · {o.trackingNumber}</p>}
          {(o.status === stages[3] || o.status === stages[4]) && (
            <a
              href={dhlTracking}
              target="_blank"
              rel="noopener noreferrer"
              className="block underline"
            >
              DHL’de kargoyu takip et ↗
            </a>
          )}
          <small>DHL API · Bağlı değil</small>
        </article>
        <article>
          <h2>Ödeme</h2>
          <p>Bireysel · {o.name}</p>
          <p>
            {o.method} · {o.payment}
          </p>
          <hr className="my-2" />
          <h2>Geçmiş</h2>
          {o.history.map((h) => (
            <p key={h.id}>
              {h.time} · {h.status}
            </p>
          ))}
        </article>
      </div>
      <article className="no-print space-y-4">
        <h2>Sipariş durumu</h2>
        <p className="my-2">{o.status}</p>
        {next && (
          <form action={submit}>
            <input type="hidden" name="number" value={o.id} />
            <input type="hidden" name="status" value={o.status} />
            {next === stages[3] && (
              <label className="block mb-3">
                DHL takip numarası (isteğe bağlı)
                <input
                  className="block mt-1"
                  name="trackingNumber"
                  maxLength={50}
                />
              </label>
            )}
            <button className="tool primary" disabled={pending || cancelling}>
              {pending ? "Kaydediliyor…" : next + " olarak işaretle"}
            </button>
            {error && <p role="alert">{error}</p>}
          </form>
        )}
        {shipped && (
          <form
            key={o.id + ":" + (o.trackingNumber ?? "")}
            action={submitTrack}
            className="border-t pt-4 space-y-2"
          >
            <input type="hidden" name="number" value={o.id} />
            <label className="block">
              DHL takip numarası
              <input
                className="block mt-1 w-full max-w-xs"
                name="trackingNumber"
                maxLength={50}
                defaultValue={o.trackingNumber ?? ""}
                placeholder="Takip numarası girin veya boş bırakıp kaldırın"
              />
            </label>
            <button className="tool" disabled={savingTrack}>
              {savingTrack ? "Kaydediliyor…" : "Takip numarasını kaydet"}
            </button>
            {trackMsg && <p role="status">{trackMsg}</p>}
          </form>
        )}
        {cancellable && (
          <form action={submitCancel} className="border-t pt-4">
            <input type="hidden" name="number" value={o.id} />
            <button
              className="tool text-red-800"
              disabled={pending || cancelling}
              onClick={async (e) => {
                e.preventDefault();
                const button = e.currentTarget;
                if (
                  await ask({
                    title: "Sipariş iptal edilsin mi?",
                    message:
                      "#" +
                      o.id +
                      " numaralı sipariş iptal edilecek" +
                      (restoresStock
                        ? " ve ürün stokları geri eklenecek"
                        : "") +
                      ". Bu işlem geri alınamaz.",
                    action: "Siparişi iptal et",
                  })
                )
                  button.form?.requestSubmit(button);
              }}
            >
              {cancelling ? "İptal ediliyor…" : "Siparişi iptal et"}
            </button>
            {cancelError && <p role="alert">{cancelError}</p>}
          </form>
        )}
      </article>
    </>
  );
}
export default function OrderBook({
  products,
  rules,
  sales,

  fresh = false,
  initial = "",
}: {
  products: Product[];
  rules: ShippingRules;
  sales: Sale[];

  fresh?: boolean;
  initial?: string;
}) {
  const [selectedId, select] = useState(initial);
  const selected =
    selectedId === "new" ? "new" : sales.find((o) => o.id === selectedId);
  const [status, filter] = useState<string>(fresh ? stages[0] : ""),
    [q, query] = useState(""),
    [method, pay] = useState(""),
    [delivery, ship] = useState("");
  const source = sales;
  const paid = sales.filter(
    (o) =>
      !o.isTest &&
      o.payment === paymentStates.paid &&
      o.status !== cancelledStage,
  );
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
              "Gerçek ödenen tutar",
              money(paid.reduce((a, o) => a + o.total, 0)),
              paid.length + " gerçek sipariş",
              "payments",
            ],
            [
              "Hazırlanacak",
              sales.filter((o) =>
                productionStages.some((stage) => stage === o.status),
              ).length,
              "Kargoya verilmemiş",
              "bakery_dining",
            ],
            [
              "Ödeme bekleyen",
              sales.filter((o) => o.payment === paymentStates.pending).length,
              "Ödeme bekleyen siparişler",
              "schedule",
            ],
            [
              "Yolda",
              sales.filter((o) => o.status === stages[3]).length,
              "DHL Kargo’ya teslim edildi",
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
        {["", ...allOrderStages].map((s) => (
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
            options: [carrier],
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
        <button className="order" key={o.id} onClick={() => select(o.id)}>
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
            <b>
              {o.isTest
                ? "Test siparişi"
                : o.method === "Telefon"
                  ? "Telefon siparişi"
                  : o.slot}
            </b>
            <small>{o.delivery}</small>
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
        <Sheet close={() => select("")}>
          {selected === "new" ? (
            <PhoneOrder products={products} rules={rules} onCreated={select} />
          ) : (
            <Detail o={selected} />
          )}
        </Sheet>
      )}
    </div>
  );
}

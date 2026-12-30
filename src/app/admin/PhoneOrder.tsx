"use client";
import { useRef, useState, useTransition } from "react";
import { shippingFee, type ShippingRules } from "@/lib/order";
import type { Product } from "@/types/product";
import { money } from "./sales";
import { createPhoneOrder } from "./order-actions";

export default function PhoneOrder({
  products,
  rules,
  onCreated,
}: {
  products: Product[];
  rules: ShippingRules;
  onCreated: (number: string) => void;
}) {
  const [qty, set] = useState<Record<string, number>>({});
  const [busy, start] = useTransition();
  const [error, tell] = useState("");
  const token = useRef("");
  const subtotal = products.reduce(
    (n, p) => n + (qty[p.id] || 0) * p.priceKurus,
    0,
  );
  const fee = shippingFee(subtotal, rules);
  const empty = !Object.values(qty).some((n) => n > 0);
  return (
    <form
      className="workspace space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (busy) return;
        const form = new FormData(e.currentTarget);
        token.current ||= crypto.randomUUID();
        form.set("requestId", token.current);
        tell("");
        start(async () => {
          const result = await createPhoneOrder(form);
          if (result.number) onCreated(result.number);
          else tell(result.error ?? "Kaydedilemedi.");
        });
      }}
    >
      <h2>Telefon siparişi</h2>
      <p className="hint">
        Yalnızca admin panelinde görünür. Stoktan düşer, müşteri hesabı açılmaz
        ve ödeme alınmaz.
      </p>
      <fieldset disabled={busy} className="space-y-4">
        <div className="fields">
          <label>
            Ad soyad
            <input
              name="recipientName"
              required
              minLength={2}
              maxLength={100}
            />
          </label>
          <label>
            Telefon
            <input
              name="recipientPhone"
              type="tel"
              required
              minLength={10}
              maxLength={22}
            />
          </label>
          <label className="wide">
            Teslimat adresi
            <textarea
              name="address"
              required
              maxLength={500}
              placeholder="İl, ilçe, mahalle, sokak, bina ve daire"
            />
          </label>
          <label className="wide">
            Sipariş notu
            <textarea name="note" maxLength={500} />
          </label>
        </div>
        <h3>Ürünler</h3>
        {products.map((p) => (
          <label key={p.id} className="flex items-center gap-3 border-b py-2">
            <img src={p.image} alt="" className="thumb" />
            <span className="flex-1">
              {p.name}
              <small>
                {p.price} · Stok {p.stock}
              </small>
            </span>
            <input type="hidden" name={"price:" + p.id} value={p.priceKurus} />
            <input
              aria-label={p.name + " adedi"}
              type="number"
              style={{ width: 88 }}
              min={0}
              max={p.stock}
              disabled={!p.stock}
              name={"qty:" + p.id}
              placeholder="0"
              onChange={(e) => set({ ...qty, [p.id]: Number(e.target.value) })}
            />
          </label>
        ))}
        <input type="hidden" name="fee" value={fee} />
        <p>
          Ürünler {money(subtotal / 100)} · DHL Kargo{" "}
          {money(empty ? 0 : fee / 100)}
        </p>
        <h2>Toplam {money(empty ? 0 : (subtotal + fee) / 100)}</h2>
        {subtotal < rules.minimumKurus && (
          <p>Minimum ürün toplamı {money(rules.minimumKurus / 100)}</p>
        )}
        {error && <p role="alert">{error}</p>}
        <button
          className="tool primary"
          disabled={empty || subtotal < rules.minimumKurus}
        >
          {busy ? "Kaydediliyor…" : "Telefon siparişini kaydet"}
        </button>
      </fieldset>
    </form>
  );
}

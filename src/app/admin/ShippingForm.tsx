"use client";
import { useActionState } from "react";
import type { ShippingSettings } from "@prisma/client";
import { saveShipping } from "./shipping-actions";

export default function ShippingForm({
  settings,
}: {
  settings: ShippingSettings;
}) {
  const [message, submit, busy] = useActionState(saveShipping, "");
  return (
    <article id="kargo">
      <div className="line">
        <h2>Kargo ve sipariş</h2>
        <span className="badge">DHL API · Bağlı değil</span>
      </div>
      <form action={submit} className="space-y-4">
        <p>
          Limitler kargo hariç ürün toplamına göre hesaplanır. Değişiklikler
          yeni siparişlerde geçerlidir.
        </p>
        <div className="fields">
          <label>
            Minimum sipariş tutarı (TL)
            <input
              name="minimum"
              type="number"
              required
              min="0"
              max="9999999.99"
              step="0.01"
              defaultValue={settings.minimumKurus / 100}
            />
            <small>0 girerseniz alt sınır uygulanmaz.</small>
          </label>
          <label>
            DHL kargo ücreti (TL)
            <input
              name="fee"
              type="number"
              required
              min="0"
              max="9999999.99"
              step="0.01"
              defaultValue={settings.feeKurus / 100}
            />
          </label>
          <label>
            Ücretsiz kargo eşiği (TL)
            <input
              name="freeFrom"
              type="number"
              min="0"
              max="9999999.99"
              step="0.01"
              defaultValue={
                settings.freeFromKurus === null
                  ? ""
                  : settings.freeFromKurus / 100
              }
            />
            <small>
              Bu tutara ulaşınca kargo ücretsizdir. Boş bırakırsanız eşik devre
              dışı kalır.
            </small>
          </label>
        </div>
        <button className="tool primary" disabled={busy}>
          {busy ? "Kaydediliyor…" : "Kargo ayarlarını kaydet"}
        </button>
        {message && <p role="status">{message}</p>}
      </form>
    </article>
  );
}

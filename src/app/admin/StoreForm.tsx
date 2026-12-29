"use client";
import { useActionState } from "react";
import type { StoreSettings } from "@prisma/client";
import { saveStore } from "./store-actions";
export default function StoreForm({ settings }: { settings: StoreSettings }) {
  const [message, submit, busy] = useActionState(saveStore, "");
  return (
    <article>
      <h2>Duyuru ve stok uyarısı</h2>
      <form key={settings.version} action={submit} className="space-y-4">
        <input type="hidden" name="version" value={settings.version} />
        <label>
          <input
            type="checkbox"
            name="showAnnouncement"
            defaultChecked={settings.showAnnouncement}
          />{" "}
          Mağazada duyuru şeridini göster
        </label>
        <label>
          Duyuru metni
          <input
            name="announcement"
            maxLength={180}
            defaultValue={settings.announcement}
          />
        </label>
        <label>
          Az stok uyarı sınırı
          <input
            type="number"
            required
            min="0"
            max="9999999"
            name="lowStock"
            defaultValue={settings.lowStock}
          />
          <small>
            Bu adedin altında kalan ürünler yönetim panelinde işaretlenir. 0
            girerseniz uyarı kapanır.
          </small>
        </label>
        <button className="tool primary" disabled={busy}>
          {busy ? "Kaydediliyor…" : "Duyuru ve stok ayarlarını kaydet"}
        </button>
      </form>
      {message && <p role="status">{message}</p>}
    </article>
  );
}

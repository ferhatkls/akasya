"use client";
import { useActionState } from "react";
import { changePassword } from "./security-actions";

export default function Security() {
  const [message, submit, busy] = useActionState(changePassword, "");
  return (
    <article>
      <h2>Şifre değiştir</h2>
      <form action={submit} className="space-y-3">
        <label>
          Mevcut şifre
          <input
            type="password"
            required
            name="password"
            autoComplete="current-password"
          />
        </label>
        <div className="fields">
          <label>
            Yeni şifre
            <input
              type="password"
              required
              minLength={12}
              name="next"
              autoComplete="new-password"
            />
          </label>
          <label>
            Yeni şifre tekrarı
            <input
              type="password"
              required
              minLength={12}
              name="repeat"
              autoComplete="new-password"
            />
          </label>
        </div>
        <p>
          En az 12 karakter kullanın. Şifre değişince diğer oturumlar kapatılır.
        </p>
        <button className="tool primary" disabled={busy}>
          {busy ? "Güncelleniyor…" : "Şifreyi güncelle"}
        </button>
        {message && <p role="status">{message}</p>}
      </form>
    </article>
  );
}

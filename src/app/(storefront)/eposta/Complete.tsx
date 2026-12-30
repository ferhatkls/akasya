"use client";
import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { finishEmail } from "@/app/actions/email";

export default function Complete({
  mode,
  next,
}: {
  mode: string;
  next: string;
}) {
  const [token, setToken] = useState<string | null>(null);
  const [msg, action, busy] = useActionState(finishEmail, "");
  useEffect(() => {
    setToken(window.location.hash.slice(1));
  }, []);
  const password = mode === "register" || mode === "reset";
  const label =
    mode === "register"
      ? "Hesap oluştur"
      : mode === "reset"
        ? "Şifreyi yenile"
        : "E-postayı doğrula";
  return (
    <main className="customer wrap">
      <section className="box max-w-lg mx-auto">
        <h1>{mode === "register" ? "Üyeliğini tamamla" : label}</h1>
        {token === null ? (
          <p>Bağlantı açılıyor…</p>
        ) : !/^[a-f0-9]{64}$/.test(token) ? (
          <p>Geçersiz bağlantı. E-postanızdaki bağlantıyı yeniden açın.</p>
        ) : (
          <form action={action} className="space-y-4">
            <input type="hidden" name="mode" value={mode} />
            <input type="hidden" name="token" value={token} />
            <input type="hidden" name="next" value={next} />
            {password ? (
              <>
                <label className="block">
                  Yeni şifre
                  <input
                    type="password"
                    name="password"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    placeholder="En az 8 karakter"
                  />
                </label>
                <label className="block">
                  Şifre tekrarı
                  <input
                    type="password"
                    name="confirmPassword"
                    autoComplete="new-password"
                    required
                    minLength={8}
                  />
                </label>
              </>
            ) : (
              <p>
                Bu adresi hesabınızla ilişkilendirmek için doğrulamayı
                tamamlayın.
              </p>
            )}
            <button className="cta" disabled={busy}>
              {busy ? "İşleniyor…" : label}
            </button>
            {msg && <p role="status">{msg}</p>}
          </form>
        )}
        <Link href="/giris" className="inline-block mt-5 underline">
          Giriş sayfasına dön
        </Link>
      </section>
    </main>
  );
}

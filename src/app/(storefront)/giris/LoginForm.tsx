"use client";
import { useActionState, useState } from "react";
import { authenticate } from "@/app/actions/customer";
export default function LoginForm({ next }: { next: string }) {
  const [mode, set] = useState("login"),
    register = mode === "register";
  const [error, submit, busy] = useActionState(authenticate, "");
  return (
    <div className="col-span-7 p-gutter-xl customer">
      <div className="flex gap-2 mb-6">
        {["login", "register"].map((k) => (
          <button
            key={k}
            className={k === mode ? "cta" : "pill"}
            onClick={() => set(k)}
            aria-pressed={k === mode}
          >
            {k === "login" ? "Giriş Yap" : "Kayıt Ol"}
          </button>
        ))}
      </div>
      <form action={submit} className="space-y-4" key={mode}>
        <input type="hidden" name="mode" value={mode} />
        <input type="hidden" name="next" value={next} />
        {register && (
          <label>
            Ad soyad
            <input
              required
              name="name"
              minLength={2}
              maxLength={100}
              autoComplete="name"
            />
          </label>
        )}
        <label>
          E-posta adresi
          <input
            autoComplete="email"
            name="email"
            type="email"
            placeholder="ornek@eposta.com"
            required
          />
        </label>
        <label>
          Şifre
          <input
            name="password"
            type="password"
            required
            autoComplete={register ? "new-password" : "current-password"}
            minLength={register ? 10 : 1}
            placeholder={register ? "En az 10 karakter" : "Şifreniz"}
          />
        </label>
        {register ? (
          <label>
            Şifre tekrarı
            <input
              name="confirm"
              type="password"
              required
              autoComplete="new-password"
            />
          </label>
        ) : (
          <label>
            <input type="checkbox" name="remember" /> Beni hatırla
          </label>
        )}
        {error && (
          <p role="alert" className="text-red-800">
            {error}
          </p>
        )}
        <button className="cta w-full" disabled={busy}>
          {busy ? "Lütfen bekleyin…" : register ? "Hesap oluştur" : "Giriş yap"}
        </button>
        <small>
          Deneme mağazası · Gerçek kişisel bilgiler veya başka hesaplarda
          kullandığınız şifreleri girmeyin.
        </small>
      </form>
    </div>
  );
}

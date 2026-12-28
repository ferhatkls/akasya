"use client";
import { useActionState, useState } from "react";
import { authenticate } from "@/app/actions/customer";
export default function LoginForm({ next }: { next: string }) {
  const [mode, set] = useState("login");
  return (
    <div className="col-span-7 p-gutter-xl customer">
      <div className="flex gap-2 mb-6">
        {["login", "register"].map((k) => (
          <button
            key={k}
            type="button"
            className={k === mode ? "cta" : "pill"}
            onClick={() => set(k)}
            aria-pressed={k === mode}
          >
            {k === "login" ? "Giriş Yap" : "Kayıt Ol"}
          </button>
        ))}
      </div>
      <Credentials key={mode} next={next} mode={mode} />
    </div>
  );
}
function Credentials({ next, mode }: { next: string; mode: string }) {
  const register = mode === "register";
  const [email, setEmail] = useState("");
  const [error, submit, busy] = useActionState(authenticate, "");
  return (
    <form action={submit} className="space-y-4">
      <input type="hidden" name="mode" value={mode} />
      <input type="hidden" name="next" value={next} />

      <label>
        E-posta adresi
        <input
          autoComplete="username"
          name="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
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
          minLength={register ? 8 : 1}
          placeholder={register ? "En az 8 karakter" : "Şifreniz"}
        />
      </label>
      {!register && (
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
  );
}

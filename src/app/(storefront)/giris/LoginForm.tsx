"use client";
import { useActionState, useState } from "react";
import { emailRequest } from "@/app/actions/email";
import { authenticate } from "@/app/actions/customer";
export default function LoginForm({
  next,
  reset,
}: {
  next: string;
  reset: boolean;
}) {
  const [mode, set] = useState("login");
  return (
    <div className="col-span-7 max-lg:order-first p-gutter-xl customer">
      {reset && (
        <p role="status" className="mb-3">
          Şifreniz yenilendi. Yeni şifrenizle giriş yapabilirsiniz.
        </p>
      )}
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
      <Credentials key={mode} next={next} mode={mode} />{" "}
      <button
        type="button"
        className="underline mt-4"
        onClick={() => set(mode === "reset" ? "login" : "reset")}
      >
        {mode === "reset" ? "Girişe dön" : "Şifremi unuttum"}
      </button>
    </div>
  );
}
function Credentials({ next, mode }: { next: string; mode: string }) {
  const register = mode === "register";
  const login = mode === "login";
  const [email, setEmail] = useState("");
  const [error, submit, busy] = useActionState(
    login ? authenticate : emailRequest,
    "",
  );
  return (
    <form action={submit} className="space-y-4">
      {!login && (
        <p>
          {register
            ? "Hesabınız, e-posta bağlantısını açıp şifrenizi belirlediğinizde oluşturulur."
            : "Şifrenizi yenilemek için hesabınızdaki e-posta adresini girin."}
        </p>
      )}
      {!login && process.env.NODE_ENV === "development" && (
        <small>
          Farklı adreslerle deneme hesabı açabilirsiniz. Bağlantılar Resend test
          kutusuna gönderilir.
        </small>
      )}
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
      {login && (
        <>
          <label>
            Şifre
            <input
              name="password"
              type="password"
              required
              autoComplete="current-password"
              minLength={1}
              placeholder="Şifreniz"
            />
          </label>

          <label>
            <input type="checkbox" name="remember" /> Beni hatırla
          </label>
        </>
      )}
      {error && <p role="status">{error}</p>}
      <button className="cta w-full" disabled={busy}>
        {busy
          ? "Lütfen bekleyin…"
          : register
            ? "Doğrulama bağlantısı gönder"
            : login
              ? "Giriş yap"
              : "Şifre yenileme bağlantısı gönder"}
      </button>
      <small>
        Deneme mağazası · Gerçek kişisel bilgiler veya başka hesaplarda
        kullandığınız şifreleri girmeyin.
      </small>
    </form>
  );
}

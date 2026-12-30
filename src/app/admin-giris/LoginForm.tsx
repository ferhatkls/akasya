"use client";
import { useActionState, useState } from "react";
import { adminLogin } from "@/app/actions/admin";
export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [show, setShow] = useState(false);
  const [error, submit, busy] = useActionState(adminLogin, "");
  return (
    <form action={submit} className="space-y-4">
      <label>
        E-posta adresi
        <input
          name="email"
          type="email"
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </label>
      <label>
        Şifre
        <div className="relative">
          <input
            name="password"
            type={show ? "text" : "password"}
            autoComplete="current-password"
            className="pr-11"
            required
          />
          <button
            type="button"
            aria-label={show ? "Şifreyi gizle" : "Şifreyi göster"}
            onClick={() => setShow((v) => !v)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#604d42] hover:text-[#233e30]"
          >
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-[20px]"
            >
              {show ? "visibility_off" : "visibility"}
            </span>
          </button>
        </div>
      </label>
      {error && (
        <p role="alert" className="text-red-800">
          {error}
        </p>
      )}
      <button
        className="w-full rounded-full px-5 py-3 font-medium text-[#fff9f0] bg-[#3b2418] hover:bg-[#523424] disabled:opacity-60"
        disabled={busy}
      >
        {busy ? "Giriş yapılıyor…" : "Giriş yap"}
      </button>
    </form>
  );
}

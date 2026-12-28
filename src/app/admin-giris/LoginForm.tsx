"use client";
import { useActionState, useState } from "react";
import { adminLogin } from "@/app/actions/admin";
export default function LoginForm() {
  const [email, setEmail] = useState("");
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
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </label>
      {error && (
        <p role="alert" className="text-red-800">
          {error}
        </p>
      )}
      <button className="cta w-full" disabled={busy}>
        {busy ? "Giriş yapılıyor…" : "Giriş yap"}
      </button>
    </form>
  );
}

"use client";
import { useActionState } from "react";
import { testResend } from "./resend-actions";
export default function ResendTest({ ready }: { ready: boolean }) {
  const [message, action, pending] = useActionState(testResend, "");
  return (
    <form action={action} className="border-b py-3">
      <div className="line">
        <strong>Resend · E-posta</strong>
        <span>{ready ? "Test adresi yapılandırıldı" : "Bağlı değil"}</span>
      </div>
      <small>
        Yalnızca tanımlı test adresine gönderilir. Aynı dakika içinde yinelenen
        istekler tek gönderim sayılır.
      </small>
      <button disabled={!ready || pending} className="tool mt-3">
        {pending ? "Gönderiliyor…" : "Test e-postası gönder"}
      </button>
      {message && (
        <p role="status" className="mt-2">
          {message}
        </p>
      )}
    </form>
  );
}

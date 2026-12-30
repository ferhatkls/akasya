"use client";
import { useActionState } from "react";
import { createCustomerMessage } from "@/app/actions/message";

export default function ContactForm() {
  const [msg, action, busy] = useActionState(createCustomerMessage, "");
  return (
    <form action={action} className="flex flex-col gap-gutter-md">
      <label className="flex flex-col gap-1.5">
        <span className="font-label text-label-md">Konu</span>
        <select
          name="subject"
          className="rounded-md border border-light-outline-variant px-gutter-md py-2.5 text-body-md"
        >
          <option>Genel Bilgi</option>
          <option>Kurumsal / Toplu Sipariş</option>
          <option>Görüş ve Öneri</option>
        </select>
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="font-label text-label-md">Mesajınız</span>
        <textarea
          className="rounded-md border border-light-outline-variant px-gutter-md py-2.5 text-body-md"
          placeholder="Talebinizi kısaca paylaşabilirsiniz..."
          rows={4}
          name="body"
          required
          maxLength={3000}
        ></textarea>
      </label>
      <button
        className="self-start inline-flex items-center gap-gutter-sm px-gutter-xl py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90"
        type="submit"
        disabled={busy}
      >
        <span>{busy ? "Gönderiliyor…" : "Mesajı Gönder"}</span>
      </button>
      {msg && <p role="status">{msg}</p>}
    </form>
  );
}

"use client";
import { useActionState } from "react";
import { sendMessage } from "@/app/actions/message";

type Props = {
  user: { name: string; email: string; phone: string | null } | null;
};

export default function ContactForm({ user }: Props) {
  const [msg, action, busy] = useActionState(sendMessage, "");
  return (
    <form id="mesaj" action={action} className="flex flex-col gap-gutter-md">
      <div className="grid grid-cols-2 gap-gutter-md">
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md">Ad Soyad</span>
          <input
            className="rounded-md border border-light-outline-variant px-gutter-md py-2.5 text-body-md"
            placeholder="Adınız ve soyadınız"
            type="text"
            name="name"
            defaultValue={user?.name ?? ""}
            required
            maxLength={100}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md">Telefon</span>
          <input
            className="rounded-md border border-light-outline-variant px-gutter-md py-2.5 text-body-md"
            placeholder="05XX XXX XX XX"
            type="tel"
            name="phone"
            defaultValue={user?.phone ?? ""}
            maxLength={30}
          />
        </label>
      </div>
      <label className="flex flex-col gap-1.5">
        <span className="font-label text-label-md">E-posta Adresi</span>
        <input
          className="rounded-md border border-light-outline-variant px-gutter-md py-2.5 text-body-md"
          placeholder="ornek@eposta.com"
          type="email"
          name="email"
          defaultValue={user?.email ?? ""}
          required
        />
      </label>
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

"use client";
import { bakery } from "@/lib/bakery";
import { useActionState } from "react";
import { sendMessage } from "@/app/actions/message";
import Link from "next/link";
export default function Contact() {
  const [msg, action, busy] = useActionState(sendMessage, "");
  return (
    <main className="mb-section flex-1 max-w-[1280px] mx-auto w-full px-gutter-xl py-gutter-xl">
      <div className="mb-gutter-xl">
        <h1 className="font-headline text-display-md text-light-on-surface">
          İletişim
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant mt-1">
          Sorularınız ve toplu sipariş talepleriniz için bize ulaşın.
        </p>
      </div>
      <div className="grid grid-cols-12 gap-gutter-xl items-start">
        <div className="col-span-5 flex flex-col gap-gutter-lg">
          <div className="rounded-xl bg-light-secondary text-light-on-secondary border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md">
              İletişim Bilgileri
            </h2>
            <a
              className="flex items-start gap-gutter-sm hover:underline"
              href={bakery.directions}
            >
              <span aria-hidden className="material-symbols-outlined">
                location_on
              </span>
              <span>{bakery.address}</span>
            </a>
            <div className="flex items-start gap-gutter-sm">
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-[20px] mt-0.5"
              >
                call
              </span>
              <div>
                <div className="font-label text-label-md">Telefon</div>
                <div className="font-body text-body-md">
                  <a href={bakery.tel}>{bakery.phone}</a>
                </div>
              </div>
            </div>
            <div className="flex items-start gap-gutter-sm">
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-[20px] mt-0.5"
              >
                mail
              </span>
              <div>
                <div className="font-label text-label-md">Mesaj</div>
                <div className="font-body text-body-md">
                  <a className="underline" href="#mesaj">
                    İletişim formunu aç
                  </a>
                </div>
              </div>
            </div>
            <div className="flex items-start gap-gutter-sm">
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-[20px]"
              >
                photo_camera
              </span>
              <div>
                <div className="text-label-md">Instagram</div>
                <a
                  className="text-body-md hover:underline"
                  target="_blank"
                  rel="noreferrer"
                  href={bakery.instagram}
                >
                  @akasyaunlumamulleri
                </a>
              </div>
            </div>
          </div>
          <Link
            href="/subemiz"
            className="rounded-xl border border-light-outline-variant bg-white p-gutter-lg flex items-center justify-between hover:bg-light-surface-container-low"
          >
            <span className="text-label-lg">Şubemiz ve çalışma saatleri</span>
            <span aria-hidden="true" className="material-symbols-outlined">
              arrow_forward
            </span>
          </Link>
        </div>
        <div className="col-span-7 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-lg">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Bize Mesaj Gönderin
          </h2>
          <form
            id="mesaj"
            action={action}
            className="flex flex-col gap-gutter-md"
          >
            <div className="grid grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md">Ad Soyad</span>
                <input
                  className="rounded-md border border-light-outline-variant px-gutter-md py-2.5 text-body-md"
                  placeholder="Adınız ve soyadınız"
                  type="text"
                  name="name"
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
              <span>Mesajı Gönder</span>
            </button>
            <p role="status">{msg}</p>
          </form>
        </div>
      </div>
    </main>
  );
}

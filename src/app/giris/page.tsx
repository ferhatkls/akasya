"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
export default function Login() {
  const [second, setSecond] = useState(false);
  return (
    <main className="flex-1 max-w-[1280px] mx-auto w-full px-gutter-xl py-section flex items-center justify-center">
      <div className="w-full max-w-4xl rounded-xl overflow-hidden bg-light-surface-container-lowest border border-light-outline-variant shadow-sm grid grid-cols-12">
        <div className="col-span-5 bg-light-secondary flex flex-col justify-between p-gutter-xl text-light-on-secondary">
          <div>
            <h1 className="font-headline text-headline-lg mb-2">
              Akasya Ailesine Hoş Geldiniz
            </h1>
            <p className="font-body text-body-md">
              Siparişlerinizi kolayca takip edin, favori lezzetlerinizi kaydedin
              ve kayıtlı adreslerinizle hızlıca sipariş verin.
            </p>
          </div>
          <Image
            alt="Akasya’nın kalp şeklinde dizilmiş simit ve hamur işleri"
            className="w-full h-56 object-cover rounded-lg border border-light-outline-variant mt-gutter-lg"
            height="850"
            src="/images/about/akasya-lezzetleri.webp"
            width="1100"
            sizes="(max-width: 760px) 92vw, 50vw"
          />
        </div>

        <div className="col-span-7 p-gutter-xl flex flex-col gap-gutter-lg">
          <div
            aria-label="Hesap işlemleri"
            className="inline-flex self-start p-1 rounded-full bg-light-surface-container border border-light-outline-variant gap-1"
            role="tablist"
          >
            <button
              id="tab-login"
              role="tab"
              onClick={() => {
                setSecond(false);
              }}
              aria-selected={!second}
              className={
                !second
                  ? "px-gutter-lg py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg"
                  : "px-gutter-lg py-2 rounded-full text-light-on-surface-variant font-label text-label-lg"
              }
            >
              Giriş Yap
            </button>
            <button
              id="tab-register"
              role="tab"
              onClick={() => {
                setSecond(true);
              }}
              aria-selected={second}
              className={
                second
                  ? "px-gutter-lg py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg"
                  : "px-gutter-lg py-2 rounded-full text-light-on-surface-variant font-label text-label-lg"
              }
            >
              Kayıt Ol
            </button>
          </div>

          <div
            className="flex flex-col gap-gutter-md"
            id="panel-login"
            hidden={second}
          >
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md">E-posta Adresi</span>
              <input
                className="rounded-md border border-light-outline-variant px-gutter-md py-2.5 text-body-md"
                placeholder="ornek@eposta.com"
                type="email"
                readOnly
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md">Şifre</span>
              <input
                className="rounded-md border border-light-outline-variant px-gutter-md py-2.5 text-body-md"
                placeholder="••••••••"
                type="password"
                readOnly
              />
            </label>
            <div className="flex items-center justify-between text-body-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  className="rounded border-light-outline-variant text-light-primary focus:ring-accent"
                  disabled
                  type="checkbox"
                />
                <span>Beni hatırla</span>
              </label>
              <span className="text-light-on-surface-variant hover:text-light-on-surface underline">
                Şifremi unuttum
              </span>
            </div>
            <Link
              className="mt-gutter-sm w-full inline-flex items-center justify-center px-gutter-lg py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90"
              href="/siparislerim"
            >
              <span>Giriş Yap</span>
            </Link>
          </div>

          <div
            className="flex flex-col gap-gutter-md"
            id="panel-register"
            hidden={!second}
          >
            <div className="grid grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md">Ad Soyad</span>
                <input
                  className="rounded-md border border-light-outline-variant px-gutter-md py-2.5 text-body-md"
                  placeholder="Zeynep Kaya"
                  type="text"
                  readOnly
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md">Telefon</span>
                <input
                  className="rounded-md border border-light-outline-variant px-gutter-md py-2.5 text-body-md"
                  placeholder="05XX XXX XX XX"
                  type="tel"
                  readOnly
                />
              </label>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md">E-posta Adresi</span>
              <input
                className="rounded-md border border-light-outline-variant px-gutter-md py-2.5 text-body-md"
                placeholder="ornek@eposta.com"
                type="email"
                readOnly
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md">Şifre Oluştur</span>
              <input
                className="rounded-md border border-light-outline-variant px-gutter-md py-2.5 text-body-md"
                placeholder="En az 8 karakter"
                type="password"
                readOnly
              />
            </label>
            <Link
              className="mt-gutter-sm w-full inline-flex items-center justify-center px-gutter-lg py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90"
              href="/siparislerim"
            >
              <span>Hesap Oluştur</span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

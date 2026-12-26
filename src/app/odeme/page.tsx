"use client";
import { useState } from "react";
import Link from "next/link";

export default function Checkout() {
  const [second, setSecond] = useState(false);
  return (
    <main className="mb-section flex-1 max-w-[1280px] mx-auto w-full px-gutter-xl py-gutter-xl">
      <h1 className="font-headline text-display-md text-light-on-surface mb-gutter-xl">
        Siparişi Tamamla
      </h1>
      <div className="grid grid-cols-12 gap-gutter-xl items-start">
        <div className="col-span-7 flex flex-col gap-gutter-lg">
          <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              1. Teslimat Yöntemi
            </h2>
            <div>
              <div
                aria-label="Teslimat yöntemleri"
                className="inline-flex p-1 rounded-full bg-light-surface-container border border-light-outline-variant gap-1"
                role="tablist"
              >
                <button
                  id="tab-kurye"
                  role="tab"
                  onClick={() => {
                    setSecond(false);
                  }}
                  aria-selected={!second}
                  className={
                    !second
                      ? "inline-flex items-center gap-gutter-xs px-gutter-lg py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg"
                      : "inline-flex items-center gap-gutter-xs px-gutter-lg py-2 rounded-full text-light-on-surface-variant font-label text-label-lg hover:text-light-on-surface"
                  }
                >
                  <span
                    aria-hidden="true"
                    className="material-symbols-outlined text-[18px]"
                  >
                    local_shipping
                  </span>
                  <span>Kurye ile Teslimat</span>
                </button>
                <button
                  id="tab-gelal"
                  role="tab"
                  onClick={() => {
                    setSecond(true);
                  }}
                  aria-selected={second}
                  className={
                    second
                      ? "inline-flex items-center gap-gutter-xs px-gutter-lg py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg"
                      : "inline-flex items-center gap-gutter-xs px-gutter-lg py-2 rounded-full text-light-on-surface-variant font-label text-label-lg hover:text-light-on-surface"
                  }
                >
                  <span
                    aria-hidden="true"
                    className="material-symbols-outlined text-[18px]"
                  >
                    storefront
                  </span>
                  <span>Gel-Al (Şubeden)</span>
                </button>
              </div>
            </div>
          </section>

          <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              2. Teslimat Tarih ve Saati
            </h2>
            <div className="grid grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Tarih
                </span>
                <select className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-2.5 text-body-md">
                  <option>Bugün — 26 Aralık 2026</option>
                  <option>Yarın — 27 Aralık 2026</option>
                  <option>28 Aralık 2026</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Saat Dilimi
                </span>
                <select className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-2.5 text-body-md">
                  <option>11:00 – 13:00</option>
                  <option>14:00 – 16:00</option>
                  <option>17:00 – 19:00</option>
                </select>
              </label>
            </div>
          </section>

          <section
            className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md"
            id="address-section"
            hidden={second}
          >
            <h2 className="font-headline text-headline-md text-light-on-surface">
              3. Teslimat Adresi
            </h2>
            <div className="grid grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md">Ad Soyad</span>
                <input
                  className="rounded-md border border-light-outline-variant px-gutter-md py-2.5 text-body-md"
                  placeholder="Örn. Zeynep Kaya"
                  type="text"
                  readOnly
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md">
                  Telefon Numarası
                </span>
                <input
                  className="rounded-md border border-light-outline-variant px-gutter-md py-2.5 text-body-md"
                  placeholder="05XX XXX XX XX"
                  type="tel"
                  readOnly
                />
              </label>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md">
                Mahalle, Cadde, Sokak
              </span>
              <input
                className="rounded-md border border-light-outline-variant px-gutter-md py-2.5 text-body-md"
                placeholder="Açık teslimat adresinizi yazın"
                type="text"
                readOnly
              />
            </label>
            <div className="grid grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md">
                  Bina / Kat / Daire
                </span>
                <input
                  className="rounded-md border border-light-outline-variant px-gutter-md py-2.5 text-body-md"
                  placeholder="No: 12, D: 4"
                  type="text"
                  readOnly
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md">Kurye Notu</span>
                <input
                  className="rounded-md border border-light-outline-variant px-gutter-md py-2.5 text-body-md"
                  placeholder="Zili çalabilirsiniz"
                  type="text"
                  readOnly
                />
              </label>
            </div>
          </section>
          <section
            className="rounded-xl bg-light-secondary text-light-on-secondary border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-sm"
            id="pickup-section"
            hidden={!second}
          >
            <h2 className="font-headline text-headline-md">
              3. Gel-Al Şube Bilgisi
            </h2>
            <p className="font-body text-body-md">
              Siparişiniz seçtiğiniz saatte{" "}
              <strong>[Şube adresi bekleniyor]</strong> adresindeki fırınımızdan
              sıcak teslim edilmek üzere hazırlanacaktır.
            </p>
          </section>

          <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              4. Ödeme Yöntemi
            </h2>
            <div className="grid grid-cols-2 gap-gutter-md">
              <label className="flex items-center gap-gutter-sm p-gutter-md rounded-lg border-2 border-light-primary bg-light-surface-container-low cursor-pointer">
                <input
                  className="text-light-primary focus:ring-accent"
                  disabled
                  name="payment"
                  type="radio"
                  defaultChecked
                />
                <span className="font-label text-label-lg">
                  Kredi / Banka Kartı
                </span>
              </label>
              <label className="flex items-center gap-gutter-sm p-gutter-md rounded-lg border border-light-outline-variant cursor-pointer">
                <input
                  className="text-light-primary focus:ring-accent"
                  disabled
                  name="payment"
                  type="radio"
                />
                <span className="font-label text-label-lg">Kapıda Ödeme</span>
              </label>
            </div>
            <div className="grid grid-cols-2 gap-gutter-md pt-gutter-xs">
              <label className="col-span-2 flex flex-col gap-1.5">
                <span className="font-label text-label-md">Kart Numarası</span>
                <input
                  className="rounded-md border border-light-outline-variant px-gutter-md py-2.5 text-body-md"
                  placeholder="Demo · Bilgi girmeyin"
                  type="text"
                  readOnly
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md">
                  Son Kullanma Tarihi
                </span>
                <input
                  className="rounded-md border border-light-outline-variant px-gutter-md py-2.5 text-body-md"
                  placeholder="Demo · Bilgi girmeyin"
                  type="text"
                  readOnly
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md">CVV</span>
                <input
                  className="rounded-md border border-light-outline-variant px-gutter-md py-2.5 text-body-md"
                  placeholder="Demo · Bilgi girmeyin"
                  type="text"
                  readOnly
                />
              </label>
            </div>
          </section>
        </div>

        <aside className="col-span-5 rounded-xl bg-light-surface-container-low border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-lg sticky top-28">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Sipariş Özeti
          </h2>
          <ul className="flex flex-col gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
            <li className="flex justify-between text-body-md">
              <span>1× Ekşi Mayalı Köy Ekmeği</span>
              <span className="tabular-nums">₺95,00</span>
            </li>
            <li className="flex justify-between text-body-md">
              <span>1× Taş Fırın Susamlı Simit</span>
              <span className="tabular-nums">₺80,00</span>
            </li>
            <li className="flex justify-between text-body-md">
              <span>1× Ispanaklı Su Böreği</span>
              <span className="tabular-nums">₺240,00</span>
            </li>
          </ul>
          <div className="flex flex-col gap-gutter-xs border-b border-light-outline-variant pb-gutter-md">
            <div className="flex justify-between text-body-md">
              <span className="text-light-on-surface-variant">Ara Toplam</span>
              <span className="tabular-nums">₺415,00</span>
            </div>
            <div className="flex justify-between text-body-md">
              <span className="text-light-on-surface-variant">
                Teslimat Ücreti
              </span>
              <span className="tabular-nums" id="delivery-fee">
                ₺35,00
              </span>
            </div>
          </div>
          <div className="flex justify-between items-center">
            <span className="font-title text-title-lg">Ödenecek Tutar</span>
            <span
              className="font-headline text-headline-lg text-light-on-surface tabular-nums"
              id="checkout-total"
            >
              ₺450,00
            </span>
          </div>
          <Link
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90"
            href="/siparislerim"
          >
            <span>Siparişi Onayla</span>
          </Link>
        </aside>
      </div>
    </main>
  );
}

import Link from "next/link";
import Image from "next/image";
export default function Cart() {
  return (
    <main className="mb-section flex-1 max-w-[1280px] mx-auto w-full px-gutter-xl py-gutter-xl">
      <h1 className="font-headline text-display-md text-light-on-surface mb-gutter-xl">
        Sepetim (3 Ürün)
      </h1>
      <div className="grid grid-cols-12 gap-gutter-xl items-start">
        <div className="col-span-8 flex flex-col gap-gutter-md">
          <article className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex items-center justify-between gap-gutter-lg">
            <div className="flex items-center gap-gutter-md">
              <Image
                alt="Ekşi Mayalı Köy Ekmeği"
                className="w-24 h-24 rounded-lg object-cover"
                height="850"
                src="/images/products/ekmek/koy-ekmegi.webp"
                width="1100"
                sizes="(max-width: 760px) 92vw, 50vw"
              />
              <div>
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  Ekşi Mayalı Köy Ekmeği
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  850 gr · Bütün
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                  Birim Fiyat: ₺95,00
                </p>
              </div>
            </div>
            <div className="flex items-center gap-gutter-lg">
              <div className="inline-flex items-center rounded-full border border-light-outline-variant bg-light-surface-container-low px-1.5 py-1">
                <button
                  aria-label="Adet azalt"
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-light-surface-container"
                  type="button"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    remove
                  </span>
                </button>
                <span className="w-8 text-center font-title text-title-md tabular-nums">
                  1
                </span>
                <button
                  aria-label="Adet artır"
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-light-surface-container"
                  type="button"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    add
                  </span>
                </button>
              </div>
              <span className="font-title text-title-lg text-light-on-surface tabular-nums w-24 text-right">
                ₺95,00
              </span>
              <button
                aria-label="Ürünü kaldır"
                className="text-light-on-surface-variant hover:text-light-error"
                type="button"
              >
                <span className="material-symbols-outlined text-[20px]">
                  delete
                </span>
              </button>
            </div>
          </article>

          <article className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex items-center justify-between gap-gutter-lg">
            <div className="flex items-center gap-gutter-md">
              <Image
                alt="Taş Fırın Susamlı Simit"
                className="w-24 h-24 rounded-lg object-cover"
                height="850"
                src="/images/products/simit/susamli-simit.webp"
                width="1100"
                sizes="(max-width: 760px) 92vw, 50vw"
              />
              <div>
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  Taş Fırın Susamlı Simit
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  4'lü Paket
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                  Birim Fiyat: ₺80,00
                </p>
              </div>
            </div>
            <div className="flex items-center gap-gutter-lg">
              <div className="inline-flex items-center rounded-full border border-light-outline-variant bg-light-surface-container-low px-1.5 py-1">
                <button
                  aria-label="Adet azalt"
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-light-surface-container"
                  type="button"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    remove
                  </span>
                </button>
                <span className="w-8 text-center font-title text-title-md tabular-nums">
                  1
                </span>
                <button
                  aria-label="Adet artır"
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-light-surface-container"
                  type="button"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    add
                  </span>
                </button>
              </div>
              <span className="font-title text-title-lg text-light-on-surface tabular-nums w-24 text-right">
                ₺80,00
              </span>
              <button
                aria-label="Ürünü kaldır"
                className="text-light-on-surface-variant hover:text-light-error"
                type="button"
              >
                <span className="material-symbols-outlined text-[20px]">
                  delete
                </span>
              </button>
            </div>
          </article>

          <article className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex items-center justify-between gap-gutter-lg">
            <div className="flex items-center gap-gutter-md">
              <Image
                alt="Ispanaklı Su Böreği"
                className="w-24 h-24 rounded-lg object-cover"
                height="850"
                src="/images/products/borek/su-boregi.webp"
                width="1100"
                sizes="(max-width: 760px) 92vw, 50vw"
              />
              <div>
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  Ispanaklı Su Böreği
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  500 gr · Dilimli tepsi
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                  Birim Fiyat: ₺240,00
                </p>
              </div>
            </div>
            <div className="flex items-center gap-gutter-lg">
              <div className="inline-flex items-center rounded-full border border-light-outline-variant bg-light-surface-container-low px-1.5 py-1">
                <button
                  aria-label="Adet azalt"
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-light-surface-container"
                  type="button"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    remove
                  </span>
                </button>
                <span className="w-8 text-center font-title text-title-md tabular-nums">
                  1
                </span>
                <button
                  aria-label="Adet artır"
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-light-surface-container"
                  type="button"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    add
                  </span>
                </button>
              </div>
              <span className="font-title text-title-lg text-light-on-surface tabular-nums w-24 text-right">
                ₺240,00
              </span>
              <button
                aria-label="Ürünü kaldır"
                className="text-light-on-surface-variant hover:text-light-error"
                type="button"
              >
                <span className="material-symbols-outlined text-[20px]">
                  delete
                </span>
              </button>
            </div>
          </article>
        </div>

        <aside className="col-span-4 rounded-xl bg-light-surface-container-low border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-lg">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Sipariş Özeti
          </h2>
          <div className="flex flex-col gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
            <div className="flex items-center justify-between font-body text-body-md">
              <span className="text-light-on-surface-variant">
                Ürünler Toplamı
              </span>
              <span className="tabular-nums font-medium">₺415,00</span>
            </div>
            <div className="flex items-center justify-between font-body text-body-md">
              <span className="text-light-on-surface-variant">
                Kurye Teslimatı
              </span>
              <span className="tabular-nums font-medium">₺35,00</span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-title text-title-lg text-light-on-surface">
              Genel Toplam
            </span>
            <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
              ₺450,00
            </span>
          </div>
          <div className="flex gap-gutter-xs">
            <input
              className="flex-1 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-2 text-body-sm"
              placeholder="İndirim kodu"
              type="text"
              readOnly
            />
            <button
              className="px-gutter-md py-2 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-md hover:opacity-90"
              type="button"
            >
              Uygula
            </button>
          </div>
          <Link
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90"
            href="/odeme"
          >
            <span>Ödemeye Geç</span>
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-[18px]"
            >
              arrow_forward
            </span>
          </Link>
          <Link
            className="text-center font-label text-label-md text-light-on-surface-variant hover:text-light-on-surface underline"
            href="/urunler"
          >
            Alışverişe Devam Et
          </Link>
        </aside>
      </div>
    </main>
  );
}

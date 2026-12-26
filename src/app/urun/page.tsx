import Link from "next/link";
import Image from "next/image";
import ProductGrid from "@/components/sections/ProductGrid";
import { DetailList } from "@/data/products";
export default function Detail() {
  return (
    <main className="mb-section flex-1 max-w-[1280px] mx-auto w-full px-gutter-xl py-gutter-xl">
      <nav
        aria-label="Sayfa yolu"
        className="flex items-center gap-gutter-xs text-body-sm text-light-on-surface-variant mb-gutter-lg"
      >
        <Link className="hover:text-light-on-surface" href="/">
          Ana Sayfa
        </Link>
        <span
          aria-hidden="true"
          className="material-symbols-outlined text-[16px]"
        >
          chevron_right
        </span>
        <Link className="hover:text-light-on-surface" href="/urunler">
          Ürünler
        </Link>
        <span
          aria-hidden="true"
          className="material-symbols-outlined text-[16px]"
        >
          chevron_right
        </span>
        <span className="text-light-on-surface font-medium">
          Ekşi Mayalı Köy Ekmeği
        </span>
      </nav>

      <section className="grid grid-cols-12 gap-gutter-xl items-start mb-section">
        <div className="col-span-6 flex flex-col gap-gutter-md">
          <div className="rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest">
            <Image
              alt="Ekşi Mayalı Köy Ekmeği"
              className="w-full h-[460px] object-cover"
              height="850"
              id="main-product-img"
              src="/images/products/ekmek/koy-ekmegi.webp"
              width="1100"
              sizes="(max-width: 760px) 92vw, 50vw"
            />
          </div>
          <div className="grid grid-cols-3 gap-gutter-md">
            <button
              className="rounded-lg overflow-hidden border-2 border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              type="button"
            >
              <Image
                alt="Ekmek üst görünüm"
                className="w-full h-24 object-cover"
                height="850"
                src="/images/products/ekmek/koy-ekmegi.webp"
                width="1100"
                sizes="(max-width: 760px) 92vw, 50vw"
              />
            </button>
            <button
              className="rounded-lg overflow-hidden border border-light-outline-variant hover:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              type="button"
            >
              <Image
                alt="Hamur hazırlık aşaması"
                className="w-full h-24 object-cover"
                height="850"
                src="/images/about/firin-ustasi.webp"
                width="1100"
                sizes="(max-width: 760px) 92vw, 50vw"
              />
            </button>
            <button
              className="rounded-lg overflow-hidden border border-light-outline-variant hover:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              type="button"
            >
              <Image
                alt="Akasya taş fırınında ekmekler"
                className="w-full h-24 object-cover"
                height="850"
                src="/images/about/tas-firin.webp"
                width="1100"
                sizes="(max-width: 760px) 92vw, 50vw"
              />
            </button>
          </div>
        </div>

        <div className="col-span-6 flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <span className="self-start px-3 py-1 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-sm">
              Taş Fırından Günlük
            </span>
            <h1 className="font-headline text-display-md text-light-on-surface">
              Ekşi Mayalı Köy Ekmeği
            </h1>
            <p
              className="font-title text-headline-md text-light-on-surface tabular-nums"
              id="detail-price"
            >
              ₺95,00
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty mt-1">
              24 saat soğuk fermantasyon ile dinlendirilen, taş değirmen buğday
              unundan çıtır kabuklu ve gözenekli iç dokuya sahip geleneksel köy
              ekmeği.
            </p>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-light-on-surface">
              Gramaj ve Sunum Seçimi
            </span>
            <div className="flex flex-wrap gap-gutter-sm">
              <button
                className="weight-btn px-gutter-md py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md"
                type="button"
              >
                850 gr Bütün — ₺95,00
              </button>
              <button
                className="weight-btn px-gutter-md py-2 rounded-full bg-light-surface-container border border-light-outline-variant text-light-on-surface font-label text-label-md hover:border-light-primary"
                type="button"
              >
                850 gr Dilimli — ₺95,00
              </button>
              <button
                className="weight-btn px-gutter-md py-2 rounded-full bg-light-surface-container border border-light-outline-variant text-light-on-surface font-label text-label-md hover:border-light-primary"
                type="button"
              >
                450 gr Yarım — ₺55,00
              </button>
            </div>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">
              Fırına Notunuz (İsteğe Bağlı)
            </span>
            <input
              className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-2.5 text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-secondary focus:outline-none"
              placeholder="Örn. Çok pişmiş kabuklu veya ince dilimli olsun"
              type="text"
              readOnly
            />
          </label>

          <div className="flex items-center gap-gutter-md pt-gutter-xs">
            <div className="inline-flex items-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-2 py-1">
              <button
                aria-label="Adet azalt"
                className="w-9 h-9 rounded-full flex items-center justify-center text-light-on-surface hover:bg-light-surface-container"
                type="button"
              >
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-[18px]"
                >
                  remove
                </span>
              </button>
              <span
                className="w-10 text-center font-title text-title-md tabular-nums"
                id="qty-value"
              >
                1
              </span>
              <button
                aria-label="Adet artır"
                className="w-9 h-9 rounded-full flex items-center justify-center text-light-on-surface hover:bg-light-surface-container"
                type="button"
              >
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-[18px]"
                >
                  add
                </span>
              </button>
            </div>
            <Link
              className="flex-1 inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90 active:scale-95 transition-transform duration-state-change"
              href="/sepet"
              type="button"
            >
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-[20px]"
              >
                shopping_bag
              </span>
              <span>Sepete Ekle</span>
            </Link>
          </div>

          <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <div>
              <h2 className="font-title text-title-md text-light-on-surface mb-1">
                İçindekiler
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Taş değirmen buğday unu, tam çavdar unu, doğal ekşi maya (%22),
                içme suyu, kaya tuzu. Katkı maddesi ve koruyucu içermez.
              </p>
            </div>
            <div className="border-t border-light-outline-variant pt-gutter-sm">
              <h2 className="font-title text-title-md text-light-on-surface mb-1">
                Alerjen Uyarısı
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Gluten içerir. Susam, süt ürünleri ve sert kabuklu yemiş işlenen
                fırın ortamında üretilmiştir.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-light-outline-variant pt-section">
        <h2 className="font-headline text-headline-lg text-light-on-surface mb-gutter-lg">
          Bunları da Beğenebilirsiniz
        </h2>
        <div className="grid grid-cols-4 gap-gutter-lg items-stretch">
          <ProductGrid items={DetailList} mode="Detail" />
        </div>
      </section>
    </main>
  );
}

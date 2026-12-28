import { bakery } from "@/lib/bakery";
import Brand from "@/components/layout/Brand";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-light-primary text-light-on-primary pt-section pb-gutter-xl">
      <div className="max-w-[1280px] mx-auto px-gutter-xl">
        <div className="grid grid-cols-12 gap-gutter-xl pb-gutter-xl border-b border-light-primary-container">
          <div className="col-span-4 flex flex-col gap-gutter-md">
            <Link href="/">
              <Brand inverse />
            </Link>
            <p className="font-body text-body-md text-light-on-primary-container max-w-sm">
              Niksar’da ekmek, simit ve börekten kutlama pastalarına.
            </p>
          </div>
          <div className="col-span-2 flex flex-col gap-gutter-sm">
            <h3 className="font-title text-title-md text-light-on-primary mb-1">
              Menü
            </h3>
            <Link
              className="font-body text-body-md text-light-on-primary-container hover:text-light-on-primary"
              href="/urunler"
            >
              Ürünler
            </Link>
            <Link
              className="font-body text-body-md text-light-on-primary-container hover:text-light-on-primary"
              href="/hakkimizda"
            >
              Hakkımızda
            </Link>
            <Link
              className="font-body text-body-md text-light-on-primary-container hover:text-light-on-primary"
              href="/siparislerim"
            >
              Siparişlerim
            </Link>
          </div>
          <div className="col-span-3 flex flex-col gap-gutter-sm">
            <h3 className="font-title text-title-md text-light-on-primary mb-1">
              <Link href="/subemiz" className="hover:underline">
                Şubemiz &amp; Saatler
              </Link>
            </h3>
            <p className="font-body text-body-md text-light-on-primary-container">
              <a href={bakery.directions} className="hover:underline">
                {bakery.address}
              </a>
            </p>
            <p className="font-body text-body-md text-light-on-primary-container">
              <a href={bakery.tel}>{bakery.phone}</a>
            </p>
          </div>
          <div className="col-span-3 flex flex-col gap-gutter-sm">
            <h3 className="font-title text-title-md text-light-on-primary mb-1">
              Teslimat &amp; Destek
            </h3>
            <p className="font-body text-body-md text-light-on-primary-container">
              <a href={bakery.instagram} className="hover:underline">
                @akasyaunlumamulleri
              </a>
            </p>
            <Link
              className="font-body text-body-md text-accent hover:underline"
              href="/iletisim"
            >
              Bize Ulaşın
            </Link>
          </div>
        </div>
        <div className="pt-gutter-lg flex items-center justify-between text-body-sm text-light-on-primary-container">
          <span>© 2026 Akasya Unlu Mamulleri. Tüm hakları saklıdır.</span>
          <span>Demo mağaza · Gerçek sipariş veya ödeme alınmaz.</span>
        </div>
      </div>
    </footer>
  );
}

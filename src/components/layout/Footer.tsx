import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-light-primary text-light-on-primary pt-section pb-gutter-xl">
      <div className="max-w-[1280px] mx-auto px-gutter-xl">
        <div className="grid grid-cols-12 gap-gutter-xl pb-gutter-xl border-b border-light-primary-container">
          <div className="col-span-4 flex flex-col gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <div className="w-10 h-10 rounded-full bg-light-secondary flex items-center justify-center text-light-on-secondary">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-[22px]"
                >
                  bakery_dining
                </span>
              </div>
              <span className="font-headline text-headline-sm text-light-on-primary">
                Akasya Unlu Mamulleri
              </span>
            </div>
            <p className="font-body text-body-md text-light-on-primary-container max-w-sm">
              [Kuruluş Yılı]’ndan bu yana mahallemizin günlük taze ekmek, börek
              ve simit fırını.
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
              [Şube adresi bekleniyor]
            </p>
            <p className="font-body text-body-md text-light-on-primary-container">
              0541 101 06 60
            </p>
            <p className="font-body text-body-sm text-light-on-primary-container">
              [Çalışma saatleri bekleniyor]
            </p>
          </div>
          <div className="col-span-3 flex flex-col gap-gutter-sm">
            <h3 className="font-title text-title-md text-light-on-primary mb-1">
              Teslimat &amp; Destek
            </h3>
            <p className="font-body text-body-md text-light-on-primary-container">
              Kurye ile Teslimat &amp; Gel-Al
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

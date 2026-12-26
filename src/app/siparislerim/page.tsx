import Link from "next/link";

export default function Orders() {
  return (
    <main className="mb-section flex-1 max-w-[1280px] mx-auto w-full px-gutter-xl py-gutter-xl">
      <h1 className="font-headline text-display-md text-light-on-surface mb-gutter-xl">
        Hesabım ve Siparişlerim
      </h1>
      <div className="grid grid-cols-12 gap-gutter-xl items-start">
        <aside className="col-span-3 rounded-xl bg-light-surface-container-low border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
          <div className="pb-gutter-md mb-gutter-sm border-b border-light-outline-variant">
            <div className="font-title text-title-md text-light-on-surface">
              Zeynep Kaya
            </div>
            <div className="font-body text-body-sm text-light-on-surface-variant">
              zeynep@eposta.com
            </div>
          </div>
          <Link
            className="px-3 py-2.5 rounded-md bg-light-secondary text-light-on-secondary font-label text-label-md"
            href="/siparislerim"
          >
            Siparişlerim
          </Link>
          <span className="px-3 py-2.5 rounded-md text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-md">
            Kayıtlı Adreslerim
          </span>
          <span className="px-3 py-2.5 rounded-md text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-md">
            Favori Ürünlerim
          </span>
          <Link
            className="px-3 py-2.5 rounded-md text-light-error hover:bg-light-error-container font-label text-label-md mt-gutter-sm"
            href="/giris"
          >
            Çıkış Yap
          </Link>
        </aside>

        <div className="col-span-9 flex flex-col gap-gutter-lg">
          <section className="rounded-xl bg-light-secondary text-light-on-secondary border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-mono text-mono-md">#AKS-2048</span>
                <h2 className="font-headline text-headline-md">
                  Aktif Siparişiniz Hazırlanıyor
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-light-surface text-light-on-surface border border-light-outline-variant font-label text-label-sm">
                Kurye ile Teslimat
              </span>
            </div>
            <div className="grid grid-cols-4 gap-gutter-sm pt-gutter-sm">
              <div className="flex flex-col gap-1">
                <div className="h-2 rounded-full bg-light-primary"></div>
                <span className="font-label text-label-sm">Sipariş Alındı</span>
              </div>
              <div className="flex flex-col gap-1">
                <div className="h-2 rounded-full bg-light-primary"></div>
                <span className="font-label text-label-sm">
                  Fırında Hazırlanıyor
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <div className="h-2 rounded-full bg-light-surface-container"></div>
                <span className="font-label text-label-sm opacity-75">
                  Kurye Yolda
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <div className="h-2 rounded-full bg-light-surface-container"></div>
                <span className="font-label text-label-sm opacity-75">
                  Teslim Edildi
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant">
              <span className="font-body text-body-md">
                Ekşi Mayalı Köy Ekmeği, Taş Fırın Simit (4'lü), Ispanaklı Su
                Böreği
              </span>
              <span className="font-title text-title-lg tabular-nums">
                ₺450,00
              </span>
            </div>
          </section>

          <section className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Geçmiş Siparişler
            </h2>
            <article className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex items-center justify-between gap-gutter-lg">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-gutter-sm">
                  <span className="font-mono text-mono-md text-light-on-surface">
                    #AKS-2019
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-success text-on-success font-label text-label-sm">
                    Teslim Edildi
                  </span>
                </div>
                <p className="font-body text-body-md text-light-on-surface">
                  18 Aralık 2026 · Gel-Al (Şubeden)
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Kayısılı Fıstıklı Pasta (6–8 Kişilik), Tereyağlı Tahinli
                  Kurabiye
                </p>
              </div>
              <div className="flex items-center gap-gutter-md">
                <span className="font-title text-title-lg tabular-nums">
                  ₺845,00
                </span>
                <Link
                  className="px-gutter-md py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:opacity-90"
                  href="/sepet"
                >
                  <span>Tekrarla</span>
                </Link>
              </div>
            </article>
            <article className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex items-center justify-between gap-gutter-lg">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-gutter-sm">
                  <span className="font-mono text-mono-md text-light-on-surface">
                    #AKS-1984
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-success text-on-success font-label text-label-sm">
                    Teslim Edildi
                  </span>
                </div>
                <p className="font-body text-body-md text-light-on-surface">
                  10 Aralık 2026 · Kurye ile Teslimat
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Tam Buğdaylı Çavdar Ekmeği, Dereotlu Peynirli Poğaça (4'lü)
                </p>
              </div>
              <div className="flex items-center gap-gutter-md">
                <span className="font-title text-title-lg tabular-nums">
                  ₺220,00
                </span>
                <Link
                  className="px-gutter-md py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:opacity-90"
                  href="/sepet"
                >
                  Tekrarla
                </Link>
              </div>
            </article>
          </section>
        </div>
      </div>
    </main>
  );
}

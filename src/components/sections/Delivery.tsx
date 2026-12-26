export default function Delivery() {
  return (
    <section className="max-w-[1280px] mx-auto px-gutter-xl pb-section reveal-on-scroll">
      <div className="grid grid-cols-2 gap-gutter-lg items-stretch">
        <div className="h-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl flex items-start gap-gutter-lg shadow-sm">
          <div className="w-14 h-14 rounded-full bg-light-secondary text-light-on-secondary flex items-center justify-center shrink-0">
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-[28px]"
            >
              local_shipping
            </span>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <h3 className="font-headline text-headline-md text-light-on-surface">
              Kurye ile Sıcak Teslimat
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Seçtiğiniz 2 saatlik teslimat diliminde mahalle kuryemizle özenle
              paketlenmiş şekilde kapınıza getiriyoruz.
            </p>
          </div>
        </div>
        <div className="h-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl flex items-start gap-gutter-lg shadow-sm">
          <div className="w-14 h-14 rounded-full bg-accent text-on-accent flex items-center justify-center shrink-0">
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-[28px]"
            >
              storefront
            </span>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <h3 className="font-headline text-headline-md text-light-on-surface">
              Şubeden Gel-Al
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Siparişinizi online oluşturun, sıra beklemeden [Şube adresi
              bekleniyor] adresindeki fırınımızdan sıcak teslim alın.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

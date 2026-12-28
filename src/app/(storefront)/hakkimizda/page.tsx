import Link from "next/link";
import Image from "next/image";
export default function About() {
  return (
    <main className="flex-1">
      <section className="max-w-[1280px] mx-auto px-gutter-xl py-section grid grid-cols-12 gap-gutter-xl items-center">
        <div className="col-span-6 flex flex-col gap-gutter-md">
          <span className="self-start px-3 py-1 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-md">
            Akasya Unlu Mamulleri
          </span>
          <h1 className="font-headline text-display-lg text-light-on-surface text-balance">
            Niksar’da bir mahalle fırını
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
            Bengiler Mahallesi’nde, Cumhuriyet Caddesi üzerindeki fırınımızda
            sabah simidinden akşam sofrasının ekmeğine kadar günün her saatine
            bir lezzet bulabilirsiniz.
          </p>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            Vitrinimizdeki ürünleri incelemek için bize uğrayın. Toplu
            siparişleriniz için telefonla ya da Instagram üzerinden
            ulaşabilirsiniz.
          </p>
        </div>
        <div className="col-span-6">
          <Image
            alt="Akasya Unlu Mamulleri’nin akşam görünümü"
            className="w-full h-[440px] object-cover rounded-xl border border-light-outline-variant shadow-sm"
            height="850"
            src="/images/about/akasya-dis-cephe.webp"
            width="1100"
            sizes="(max-width: 760px) 92vw, 50vw"
          />
        </div>
      </section>

      <section className="bg-light-secondary text-light-on-secondary py-section">
        <div className="max-w-[1280px] mx-auto px-gutter-xl">
          <h2 className="font-headline text-headline-lg text-center mb-gutter-xl">
            Akasya’nın tezgâhında
          </h2>
          <div className="grid grid-cols-3 gap-gutter-lg items-stretch">
            <article className="rounded-xl bg-light-surface text-light-on-surface p-gutter-xl border border-light-outline-variant flex flex-col gap-gutter-sm">
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-3xl text-light-primary"
              >
                grain
              </span>
              <h3 className="font-headline text-headline-sm">Ekmekler</h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Kahvaltıdan akşam yemeğine, sofranıza uygun ekmeği ürünlerimiz
                arasından seçin.
              </p>
            </article>
            <article className="rounded-xl bg-light-surface text-light-on-surface p-gutter-xl border border-light-outline-variant flex flex-col gap-gutter-sm">
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-3xl text-light-primary"
              >
                local_fire_department
              </span>
              <h3 className="font-headline text-headline-sm">Simit ve börek</h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Çayın yanına susamlı simit, poğaça veya bir dilim börek alın.
              </p>
            </article>
            <article className="rounded-xl bg-light-surface text-light-on-surface p-gutter-xl border border-light-outline-variant flex flex-col gap-gutter-sm">
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-3xl text-light-primary"
              >
                verified
              </span>
              <h3 className="font-headline text-headline-sm">
                Pastalar ve tatlılar
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Kutlamanız için pasta çeşitlerini ve kaç kişilik
                hazırlayabileceğimizi bize sorun.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-gutter-xl py-section">
        <div className="flex items-end justify-between mb-gutter-xl">
          <div>
            <h2 className="font-headline text-headline-lg text-light-on-surface">
              Mutfağımızdan Kareler
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              Her gün özenle hazırlanan ekmek, pasta ve tartlarımız
            </p>
          </div>
          <Link
            className="inline-flex items-center px-gutter-lg py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90"
            href="/urunler"
          >
            <span>Ürünleri İncele</span>
          </Link>
        </div>
        <div className="grid grid-cols-3 gap-gutter-lg">
          <Image
            alt="Taş fırın köy ekmeği"
            className="w-full h-72 object-cover rounded-xl border border-light-outline-variant"
            height="850"
            src="/images/products/ekmek/koy-ekmegi.webp"
            width="1100"
            sizes="(max-width: 760px) 92vw, 50vw"
          />
          <Image
            alt="Kayısılı fıstıklı pasta"
            className="w-full h-72 object-cover rounded-xl border border-light-outline-variant"
            height="850"
            src="/images/products/pasta/kayisili-pasta.webp"
            width="1100"
            sizes="(max-width: 760px) 92vw, 50vw"
          />
          <Image
            alt="Kayısılı bademli tart"
            className="w-full h-72 object-cover rounded-xl border border-light-outline-variant"
            height="850"
            src="/images/products/tatli/kayisili-tart.webp"
            width="1100"
            sizes="(max-width: 760px) 92vw, 50vw"
          />
        </div>
      </section>
    </main>
  );
}

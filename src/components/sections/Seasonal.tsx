import Link from "next/link";
import Image from "next/image";
export default function Seasonal() {
  return (
    <section className="max-w-[1280px] mx-auto px-gutter-xl pb-section reveal-on-scroll">
      <div className="rounded-xl bg-light-secondary text-light-on-secondary overflow-hidden grid grid-cols-12 items-center border border-light-outline-variant">
        <div className="col-span-6 p-gutter-xl flex flex-col gap-gutter-md">
          <span className="self-start px-3 py-1 rounded-full bg-accent text-on-accent font-label text-label-sm">
            Mevsimlik Seçki
          </span>
          <h2 className="font-headline text-display-md text-light-on-secondary text-balance">
            Kayısılı &amp; Bademli Galette Tart
          </h2>
          <p className="font-body text-body-lg text-light-on-secondary max-w-prose text-pretty">
            Taze mevsim kayısıları, kavrulmuş badem kreması ve tereyağlı kıtır
            tart hamuruyla sınırlı sayıda günlük hazırlanıyor.
          </p>
          <div className="flex items-center gap-gutter-md pt-gutter-xs">
            <Link
              className="inline-flex items-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90"
              href="/urun"
            >
              <span>Hemen İncele</span>
            </Link>
            <span className="font-title text-title-lg text-light-on-secondary tabular-nums">
              ₺340,00
            </span>
          </div>
        </div>
        <div className="col-span-6 h-full">
          <Image
            alt="Kayısılı ve bademli mevsimlik tart"
            className="w-full h-[380px] object-cover"
            height="850"
            src="/images/products/tatli/kayisili-tart.webp"
            width="1100"
            sizes="(max-width: 760px) 92vw, 50vw"
          />
        </div>
      </div>
    </section>
  );
}

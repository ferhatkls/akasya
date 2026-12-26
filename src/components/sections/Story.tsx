import Link from "next/link";
import Image from "next/image";
export default function Story() {
  return (
    <section className="max-w-[1280px] mx-auto px-gutter-xl py-section reveal-on-scroll">
      <div className="grid grid-cols-12 gap-gutter-xl items-center">
        <div className="col-span-6">
          <div className="rounded-xl overflow-hidden border border-light-outline-variant shadow-sm">
            <Image
              alt="Akasya taş fırınında ekmeklerin hazırlanışı"
              className="w-full h-[420px] object-cover"
              height="850"
              src="/images/about/tas-firin.webp"
              width="1100"
              sizes="(max-width: 760px) 92vw, 50vw"
            />
          </div>
        </div>
        <div className="col-span-6 flex flex-col gap-gutter-md">
          <span className="font-label text-label-md text-light-on-surface-variant">
            [Kuruluş Yılı]’ndan Beri Mahallenizde
          </span>
          <h2 className="font-headline text-display-md text-light-on-surface text-balance">
            Fırından Sofraya Uzanan Sabırlı Zanaat
          </h2>
          <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
            Akasya Unlu Mamulleri’nde her gün güneş doğmadan önce hamurlarımız
            yoğrulur. Katkısız unlar, köy tereyağı ve kendi kültürümüz olan ekşi
            maya ile sabırla fermente edilen ekmeklerimiz taş fırınımızda pişer.
          </p>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Kalite ve hijyen standartlarımız: [Belge bilgisi bekleniyor].
          </p>
          <div className="pt-gutter-sm">
            <Link
              className="inline-flex items-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-lg hover:opacity-90"
              href="/hakkimizda"
            >
              <span>Hikayemizi Okuyun</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

import Link from "next/link";
import Image from "next/image";
export default function Hero() {
  return (
    <section className="relative w-full min-h-[620px] overflow-hidden flex items-center bg-light-primary">
      <Image
        alt="Akasya Unlu Mamulleri’nin ahşap raflarındaki ekmek çeşitleri"
        className="hero-zoom-img absolute inset-0 w-full h-full object-cover"
        height="850"
        id="hero-img"
        src="/images/hero/akasya-ekmek-raflari.webp"
        width="1100"
        priority
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-dark-chocolate/90 via-dark-chocolate/70 to-dark-chocolate/25 max-md:to-dark-chocolate/60"></div>
      <div className="relative z-10 max-w-[1280px] mx-auto w-full px-gutter-xl py-section">
        <div className="max-w-2xl flex flex-col gap-gutter-lg">
          <span className="self-start inline-flex items-center px-3 py-1 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-md">
            <span>Taş Fırın · Odun Ateşi</span>
          </span>
          <h1 className="font-headline text-display-lg text-light-on-primary text-balance">
            Mahallenizin Sıcak Fırını, Şimdi Kapınızda
          </h1>
          <p className="font-body text-body-lg text-light-on-primary max-w-prose text-pretty">
            Taş fırında günlük pişen ekşi mayalı ekmekler, çıtır susamlı
            simitler ve el açması böreklerle Akasya
            lezzetleri bir tık uzağınızda.
          </p>
          <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
            <Link
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded-full bg-accent text-on-accent font-label text-label-lg transition-transform duration-state-change hover:opacity-95 active:scale-95"
              href="/urunler"
            >
              <span>Sipariş Ver</span>
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-[18px]"
              >
                arrow_forward
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

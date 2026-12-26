import Link from "next/link";
import Image from "next/image";
export default function Categories() {
  return (
    <section className="max-w-[1280px] mx-auto px-gutter-xl py-section reveal-on-scroll">
      <div className="flex items-end justify-between gap-gutter-md mb-gutter-xl">
        <div>
          <h2 className="font-headline text-headline-lg text-light-on-surface">
            Kategoriler
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Günün her saati için taze fırın çeşitlerimiz
          </p>
        </div>
        <Link
          className="font-label text-label-lg text-light-on-surface underline decoration-accent underline-offset-4 hover:text-accent"
          href="/urunler"
        >
          Tümünü Gör
        </Link>
      </div>
      <div className="grid grid-cols-6 gap-gutter-lg">
        <Link
          className="group flex flex-col items-center gap-gutter-sm text-center"
          href="/urunler?kategori=ekmek"
        >
          <div className="w-36 h-36 rounded-full overflow-hidden border-2 border-light-outline-variant bg-light-surface-container p-1 transition-transform duration-state-change group-hover:-translate-y-1 group-hover:border-accent">
            <Image
              alt="Ekmek çeşitleri"
              className="w-full h-full object-cover rounded-full"
              height="850"
              src="/images/categories/akasya-ekmekleri.webp"
              width="1100"
              sizes="(max-width: 760px) 92vw, 50vw"
            />
          </div>
          <span className="font-title text-title-md text-light-on-surface group-hover:text-accent">
            Ekmek
          </span>
        </Link>
        <Link
          className="group flex flex-col items-center gap-gutter-sm text-center"
          href="/urunler?kategori=simit-pogaca"
        >
          <div className="w-36 h-36 rounded-full overflow-hidden border-2 border-light-outline-variant bg-light-surface-container p-1 transition-transform duration-state-change group-hover:-translate-y-1 group-hover:border-accent">
            <Image
              alt="Simit ve Poğaça çeşitleri"
              className="w-full h-full object-cover rounded-full"
              height="850"
              src="/images/categories/simit-ve-pogaca.webp"
              width="1100"
              sizes="(max-width: 760px) 92vw, 50vw"
            />
          </div>
          <span className="font-title text-title-md text-light-on-surface group-hover:text-accent">
            Simit &amp; Poğaça
          </span>
        </Link>
        <Link
          className="group flex flex-col items-center gap-gutter-sm text-center"
          href="/urunler?kategori=borek"
        >
          <div className="w-36 h-36 rounded-full overflow-hidden border-2 border-light-outline-variant bg-light-surface-container p-1 transition-transform duration-state-change group-hover:-translate-y-1 group-hover:border-accent">
            <Image
              alt="Börek çeşitleri"
              className="w-full h-full object-cover rounded-full"
              height="850"
              src="/images/categories/borek.webp"
              width="1100"
              sizes="(max-width: 760px) 92vw, 50vw"
            />
          </div>
          <span className="font-title text-title-md text-light-on-surface group-hover:text-accent">
            Börek
          </span>
        </Link>
        <Link
          className="group flex flex-col items-center gap-gutter-sm text-center"
          href="/urunler?kategori=pasta"
        >
          <div className="w-36 h-36 rounded-full overflow-hidden border-2 border-light-outline-variant bg-light-surface-container p-1 transition-transform duration-state-change group-hover:-translate-y-1 group-hover:border-accent">
            <Image
              alt="Pasta çeşitleri"
              className="w-full h-full object-cover rounded-full"
              height="850"
              src="/images/categories/pasta.webp"
              width="1100"
              sizes="(max-width: 760px) 92vw, 50vw"
            />
          </div>
          <span className="font-title text-title-md text-light-on-surface group-hover:text-accent">
            Pasta
          </span>
        </Link>
        <Link
          className="group flex flex-col items-center gap-gutter-sm text-center"
          href="/urunler?kategori=tatli"
        >
          <div className="w-36 h-36 rounded-full overflow-hidden border-2 border-light-outline-variant bg-light-surface-container p-1 transition-transform duration-state-change group-hover:-translate-y-1 group-hover:border-accent">
            <Image
              alt="Tatlı çeşitleri"
              className="w-full h-full object-cover rounded-full"
              height="850"
              src="/images/categories/tatli.webp"
              width="1100"
              sizes="(max-width: 760px) 92vw, 50vw"
            />
          </div>
          <span className="font-title text-title-md text-light-on-surface group-hover:text-accent">
            Tatlı
          </span>
        </Link>
        <Link
          className="group flex flex-col items-center gap-gutter-sm text-center"
          href="/urunler?kategori=kurabiye"
        >
          <div className="w-36 h-36 rounded-full overflow-hidden border-2 border-light-outline-variant bg-light-surface-container p-1 transition-transform duration-state-change group-hover:-translate-y-1 group-hover:border-accent">
            <Image
              alt="Kurabiye çeşitleri"
              className="w-full h-full object-cover rounded-full"
              height="850"
              src="/images/categories/kurabiye.webp"
              width="1100"
              sizes="(max-width: 760px) 92vw, 50vw"
            />
          </div>
          <span className="font-title text-title-md text-light-on-surface group-hover:text-accent">
            Kurabiye
          </span>
        </Link>
      </div>
    </section>
  );
}

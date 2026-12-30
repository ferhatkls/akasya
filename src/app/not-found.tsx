import Link from "next/link";
import Storefront from "./(storefront)/layout";
export default function Missing() {
  return (
    <Storefront>
      <main className="flex-1 py-28 text-center px-6">
        <span className="font-headline text-8xl text-apricot">404</span>
        <h1 className="font-headline text-headline-lg mt-5 mb-3">
          Sayfa bulunamadı
        </h1>
        <p className="text-light-on-surface-variant mb-8 max-w-md mx-auto">
          Aradığınız sayfa taşınmış veya kaldırılmış olabilir.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            className="rounded-full inline-block bg-dark-chocolate text-cream py-3 px-6 hover:bg-[#973727]"
            href="/"
          >
            Ana Sayfaya Dön
          </Link>
          <Link
            className="rounded-full inline-block border border-light-outline-variant bg-white text-light-on-surface py-3 px-6 hover:bg-light-secondary"
            href="/urunler"
          >
            Ürünleri Keşfet
          </Link>
        </div>
      </main>
    </Storefront>
  );
}

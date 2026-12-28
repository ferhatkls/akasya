import Link from "next/link";
import Storefront from "./(storefront)/layout";
export default function Missing() {
  return (
    <Storefront>
      <main className="flex-1 py-32 text-center px-6">
        <span className="font-headline text-8xl text-apricot">404</span>
        <h1 className="font-headline text-headline-lg my-6">
          Sayfa bulunamadı
        </h1>
        <Link
          className="rounded-full inline-block bg-dark-chocolate text-cream py-3 px-6 hover:bg-apricot hover:text-dark-chocolate"
          href="/"
        >
          Ana Sayfaya Dön
        </Link>
      </main>
    </Storefront>
  );
}

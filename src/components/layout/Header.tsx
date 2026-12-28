import { customer } from "@/lib/customer";
import { cart } from "@/lib/cart";
import Link from "next/link";

import MobileMenu from "./MobileMenu";
export default async function Header() {
  const [{ count }, user] = await Promise.all([cart(), customer()]);
  return (
    <header className="sticky top-0 z-40 bg-light-surface border-b border-light-outline-variant">
      <div className="max-w-[1280px] mx-auto px-gutter-xl h-20 flex items-center justify-between gap-gutter-lg">
        <Link
          className="flex items-center gap-gutter-sm shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-md"
          href="/"
        >
          <div className="w-10 h-10 rounded-full bg-light-secondary flex items-center justify-center text-light-on-secondary border border-light-outline-variant">
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-[22px]"
            >
              bakery_dining
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-headline-sm text-light-on-surface leading-none">
              Akasya
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Unlu Mamulleri
            </span>
          </div>
        </Link>
        <MobileMenu />
        <nav
          aria-label="Ana menü"
          className="hidden lg:flex items-center gap-gutter-lg"
        >
          <Link
            className="font-label text-label-lg text-light-on-surface hover:text-accent transition-colors duration-state-change"
            href="/urunler"
          >
            Ürünler
          </Link>
          <Link
            className="font-label text-label-lg text-light-on-surface hover:text-accent transition-colors duration-state-change"
            href="/hakkimizda"
          >
            Hakkımızda
          </Link>
          <Link
            className="font-label text-label-lg text-light-on-surface hover:text-accent transition-colors duration-state-change"
            href="/subemiz"
          >
            Şubemiz
          </Link>
          <Link
            className="font-label text-label-lg text-light-on-surface hover:text-accent transition-colors duration-state-change"
            href="/iletisim"
          >
            İletişim
          </Link>
        </nav>
        <div className="flex items-center gap-gutter-sm">
          <Link
            aria-label="Ürün ara"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant transition-colors duration-state-change hover:bg-light-secondary hover:text-light-on-secondary"
            href="/urunler"
          >
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-[20px]"
            >
              search
            </span>
          </Link>
          <Link
            aria-label="Hesabım"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant transition-colors duration-state-change hover:bg-light-secondary hover:text-light-on-secondary"
            href={user ? "/hesabim" : "/giris"}
            title={user?.name ?? "Giriş yap"}
          >
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-[20px]"
            >
              {user ? "account_circle" : "person"}
            </span>
          </Link>
          <Link
            aria-label={"Sepetim, " + count + " ürün"}
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-primary text-light-on-primary transition-opacity duration-state-change hover:opacity-90"
            href="/sepet"
          >
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-[20px]"
            >
              shopping_bag
            </span>
            <span
              aria-hidden="true"
              className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-accent text-on-accent font-label text-label-sm tabular-nums"
            >
              <span id="header-cart-count">{count}</span>
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}

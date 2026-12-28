import { customer } from "@/lib/customer";
import { cart } from "@/lib/cart";
import AkasyaSign from "./AkasyaSign";
import Link from "next/link";

import MobileMenu from "./MobileMenu";
export default async function Header() {
  const [{ count }, user] = await Promise.all([cart(), customer()]);
  return (
    <header className="sticky top-0 z-40 bg-[#fffaf0] border-b border-[#e7dcc5]">
      <div className="max-w-[1280px] mx-auto px-gutter-xl h-20 flex items-center justify-between gap-gutter-lg">
        <Link
          className="flex items-center gap-gutter-sm shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-md"
          href="/"
        >
          <AkasyaSign
            fill="#973727"
            className="w-[174px] max-md:w-[clamp(132px,calc(100vw-180px),158px)]"
          />
        </Link>
        <MobileMenu />
        <form role="search" action="/urunler" className="homeSearch hidden">
          <input
            type="search"
            aria-label="Ürünlerde ara"
            placeholder="Ekmek, simit, pasta ara…"
            name="q"
          />
          <button aria-label="Ara">
            <span className="material-symbols-outlined" aria-hidden>
              search
            </span>
          </button>
        </form>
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

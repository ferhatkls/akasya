import { customer } from "@/lib/customer";
import { cart } from "@/lib/cart";
import AkasyaSign from "./AkasyaSign";
import Link from "next/link";
import { storeLinks } from "./storeLinks";
import Form from "next/form";

import CartDrawer from "./CartDrawer";
import "./header.css";
import MobileMenu from "./MobileMenu";
export default async function Header() {
  const [basket, user] = await Promise.all([cart(), customer()]);
  return (
    <header className="sticky top-0 z-40 bg-[#fffaf0] border-b border-[#e7dcc5]">
      <div className="storeBar max-w-[1280px] mx-auto px-gutter-xl h-20 flex items-center justify-between gap-gutter-lg">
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
        <Form role="search" action="/urunler" className="storeSearch">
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
        </Form>
        <nav
          aria-label="Ana menü"
          className="storeLinks hidden lg:flex items-center gap-gutter-lg"
        >
          {storeLinks.map(([href, label]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-gutter-sm">
          <Link
            aria-label="Favorilerim"
            href={user ? "/hesabim?bolum=favoriler" : "/giris?next=favoriler"}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-secondary"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden>
              favorite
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
          <CartDrawer basket={basket} />
        </div>
      </div>
    </header>
  );
}

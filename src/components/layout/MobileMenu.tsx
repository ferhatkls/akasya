"use client";
import Link from "next/link";
import { useState } from "react";
export default function MobileMenu() {
  const [open, set] = useState(false);
  return (
    <div className="lg:hidden">
      <button
        aria-expanded={open}
        aria-label="Menü"
        onClick={() => set(!open)}
        className="flex"
      >
        <span className="material-symbols-outlined">
          {open ? "close" : "menu"}
        </span>
      </button>
      {open && (
        <nav
          className="absolute top-full inset-x-0 bg-cream shadow-lg p-6 grid gap-4"
          onClick={() => set(false)}
        >
          {[
            "urunler",
            "hakkimizda",
            "subemiz",
            "iletisim",
            "siparislerim",
          ].map((id, i) => (
            <Link key={id} href={"/" + id}>
              {
                [
                  "Ürünler",
                  "Hakkımızda",
                  "Şubemiz",
                  "İletişim",
                  "Siparişlerim",
                ][i]
              }
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}

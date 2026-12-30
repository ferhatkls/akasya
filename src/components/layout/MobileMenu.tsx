"use client";
import Link from "next/link";
import { storeLinks } from "./storeLinks";
import { useEffect, useState } from "react";

export default function MobileMenu() {
  const [open, set] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") set(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-label={open ? "Menüyü kapat" : "Menü"}
        onClick={() => set((v) => !v)}
        className="flex"
      >
        <span className="material-symbols-outlined">
          {open ? "close" : "menu"}
        </span>
      </button>
      {open && (
        <>
          <div
            aria-hidden="true"
            onClick={() => set(false)}
            className="fixed inset-0 top-[68px] z-30 bg-black/35"
          />
          <nav
            aria-label="Mobil menü"
            className="absolute top-full inset-x-0 z-40 bg-cream border-b border-[#e7dcc5] shadow-lg p-6 grid gap-4"
            onClick={() => set(false)}
          >
            {storeLinks.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                className="font-medium text-light-on-surface hover:text-[#973727]"
              >
                {label}
              </Link>
            ))}
          </nav>
        </>
      )}
    </div>
  );
}

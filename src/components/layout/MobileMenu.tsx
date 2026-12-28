"use client";
import Link from "next/link";
import { storeLinks } from "./storeLinks";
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
          {storeLinks.map(([href, label]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}

"use client";
import { adminLogout } from "@/app/actions/admin";
import Brand from "@/components/layout/Brand";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import Icon from "./Icon";
import { groups } from "./navigation";
export default function Nav({ counts }: { counts: Record<string, number> }) {
  const path = usePathname();
  const [open, toggle] = useState(false);
  return (
    <aside
      onKeyDown={(e) => {
        if (e.key === "Escape") toggle(false);
      }}
    >
      <div className="flex items-center justify-between p-4">
        <Link
          href="/admin"
          className="flex items-center gap-3"
          onClick={() => toggle(false)}
        >
          <Brand />
        </Link>
        <button
          className="lg:hidden"
          aria-label="Yönetim menüsü"
          aria-expanded={open}
          onClick={() => toggle(!open)}
        >
          <Icon name={open ? "close" : "menu"} />
        </button>
      </div>
      <nav className={open ? "block" : "hidden lg:block"}>
        <Link className="shop" href="/">
          <Icon name="storefront" />
          Mağazayı gör
          <span className="ml-auto">
            <Icon name="north_east" />
          </span>
        </Link>
        <form action={adminLogout}>
          <button
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[#973727] hover:bg-white"
            type="submit"
          >
            <Icon name="logout" />
            Çıkış yap
          </button>
        </form>
        {groups.map(([label, items]) => (
          <div key={label}>
            <h3>{label}</h3>
            {items.map(([slug, title, icon]) => {
              const count = counts[slug];
              const href = slug ? "/admin/" + slug : "/admin";
              return (
                <Link
                  key={title}
                  href={href}
                  onClick={() => toggle(false)}
                  aria-current={path === href ? "page" : undefined}
                >
                  <Icon name={icon} />
                  {title}
                  {count ? <b>{count}</b> : null}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
    </aside>
  );
}

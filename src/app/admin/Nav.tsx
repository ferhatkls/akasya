"use client";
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
          <span className="grid place-items-center rounded-full bg-soft-mint w-11 h-11">
            <Icon name="bakery_dining" />
          </span>
          <span>
            <strong className="font-headline text-2xl block leading-none">
              Akasya
            </strong>
            <small>Unlu Mamulleri</small>
          </span>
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

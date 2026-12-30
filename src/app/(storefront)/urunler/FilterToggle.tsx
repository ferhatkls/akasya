"use client";
import { useState } from "react";

export default function FilterToggle({
  activeCount,
  children,
}: {
  activeCount: number;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(activeCount > 0);
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="lg:hidden w-full flex items-center justify-between gap-2 rounded-lg border border-light-outline-variant bg-white px-3.5 py-2.5 text-sm font-medium text-light-on-surface"
      >
        <span className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="material-symbols-outlined text-[18px]"
          >
            tune
          </span>
          Filtrele ve sırala
          {activeCount > 0 && (
            <span className="rounded-full bg-light-secondary px-2 py-0.5 text-xs">
              {activeCount}
            </span>
          )}
        </span>
        <span
          aria-hidden="true"
          className="material-symbols-outlined text-[18px]"
        >
          {open ? "expand_less" : "expand_more"}
        </span>
      </button>
      <div className={open ? "mt-4 lg:mt-0" : "hidden lg:block"}>
        {children}
      </div>
    </div>
  );
}

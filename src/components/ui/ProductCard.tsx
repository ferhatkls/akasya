import type { Product } from "@/types/product";
import Link from "next/link";
import Image from "next/image";
export default function ProductCard({ p, mode }: { p: Product; mode: string }) {
  return (
    <article className="product-card h-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden shadow-sm flex flex-col justify-between">
      <Link href="/urun">
        <div className="p-gutter-md pb-0 relative">
          <div className="rounded-lg overflow-hidden">
            <Image
              width={700}
              height={560}
              sizes="(max-width: 700px) 94vw, 30vw"
              src={p.image}
              alt={p.name}
              className={
                "object-cover w-full " +
                (mode === "Home"
                  ? "h-52"
                  : mode === "Products"
                    ? "h-48"
                    : "h-44")
              }
            />
          </div>
          {p.badge && (
            <span className="absolute top-6 left-6 px-2.5 py-1 rounded-full bg-light-secondary text-label-sm">
              {p.badge}
            </span>
          )}
        </div>
        <div className="p-gutter-md flex flex-col gap-1">
          <h3 className="font-headline text-headline-sm">{p.name}</h3>
          <p className="text-body-sm text-light-on-surface-variant">
            {p.description}
          </p>
        </div>
      </Link>
      <footer className="px-gutter-md pb-gutter-md flex items-center justify-between gap-gutter-sm">
        <span className="text-title-lg tabular-nums">{p.price}</span>
        <Link
          href="/sepet"
          className="inline-flex items-center gap-1 px-gutter-md py-2 rounded-full bg-light-primary text-light-on-primary text-label-md hover:opacity-90"
        >
          Ekle{" "}
          <span className="material-symbols-outlined text-[16px]">add</span>
        </Link>
      </footer>
    </article>
  );
}

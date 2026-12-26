import Link from "next/link";

import ProductGrid from "@/components/sections/ProductGrid";
import { HomeList } from "@/data/products";
export default function Bestsellers() {
  return (
    <section className="bg-light-surface-container-low py-section reveal-on-scroll">
      <div className="max-w-[1280px] mx-auto px-gutter-xl">
        <div className="flex items-end justify-between gap-gutter-md mb-gutter-xl">
          <div>
            <h2 className="font-headline text-headline-lg text-light-on-surface">
              Çok Satanlar
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              Komşularımızın en çok tercih ettiği günlük lezzetler
            </p>
          </div>
          <Link
            className="font-label text-label-lg text-light-on-surface underline decoration-accent underline-offset-4 hover:text-accent"
            href="/urunler"
          >
            Tüm Ürünler
          </Link>
        </div>
        <div className="grid grid-cols-4 gap-gutter-lg items-stretch">
          <ProductGrid items={HomeList} mode="Home" />
        </div>
      </div>
    </section>
  );
}

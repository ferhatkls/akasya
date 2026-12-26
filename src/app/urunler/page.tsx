import Link from "next/link";

import ProductGrid from "@/components/sections/ProductGrid";
import { ProductsList } from "@/data/products";
import Catalog from "@/components/sections/Catalog";
export default async function Products({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string }>;
}) {
  const category = (await searchParams).kategori || "";
  const list = ProductsList.filter((p) => !category || p.category === category);
  return (
    <main className="mb-section flex-1 max-w-[1280px] mx-auto w-full px-gutter-xl py-gutter-xl">
      <div className="mb-gutter-xl">
        <nav
          aria-label="Sayfa yolu"
          className="flex items-center gap-gutter-xs text-body-sm text-light-on-surface-variant mb-gutter-sm"
        >
          <Link className="hover:text-light-on-surface" href="/">
            Ana Sayfa
          </Link>
          <span
            aria-hidden="true"
            className="material-symbols-outlined text-[16px]"
          >
            chevron_right
          </span>
          <span className="text-light-on-surface font-medium">Ürünler</span>
        </nav>
        <h1 className="font-headline text-display-md text-light-on-surface">
          Tüm Fırın Ürünleri
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant mt-1">
          Günlük taze pişen ekmek, börek, tatlı ve pastalarımızı keşfedin.
        </p>
      </div>
      <div className="grid grid-cols-12 gap-gutter-xl items-start">
        <aside className="col-span-3 flex flex-col gap-gutter-lg rounded-xl bg-light-surface-container-low border border-light-outline-variant p-gutter-lg">
          <div>
            <h2 className="font-title text-title-md text-light-on-surface mb-gutter-sm">
              Kategoriler
            </h2>
            <ul className="flex flex-col gap-1" id="category-list">
              <Catalog category={category} />
            </ul>
          </div>
          <div className="border-t border-light-outline-variant pt-gutter-md">
            <h2 className="font-title text-title-md text-light-on-surface mb-gutter-sm">
              Özellikler
            </h2>
            <div className="flex flex-col gap-2">
              <label className="flex items-center gap-2 cursor-pointer text-body-md text-light-on-surface">
                <input
                  className="rounded border-light-outline-variant text-light-primary focus:ring-accent"
                  disabled
                  type="checkbox"
                />
                <span>Ekşi Mayalı</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-body-md text-light-on-surface">
                <input
                  className="rounded border-light-outline-variant text-light-primary focus:ring-accent"
                  disabled
                  type="checkbox"
                />
                <span>Tereyağlı</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-body-md text-light-on-surface">
                <input
                  className="rounded border-light-outline-variant text-light-primary focus:ring-accent"
                  disabled
                  type="checkbox"
                />
                <span>Şekersiz Seçenek</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-body-md text-light-on-surface">
                <input
                  className="rounded border-light-outline-variant text-light-primary focus:ring-accent"
                  disabled
                  type="checkbox"
                />
                <span>Sadece Bugün Fırında</span>
              </label>
            </div>
          </div>
          <div className="border-t border-light-outline-variant pt-gutter-md">
            <h2 className="font-title text-title-md text-light-on-surface mb-gutter-sm">
              Fiyat Aralığı
            </h2>
            <div className="flex items-center gap-gutter-sm">
              <input
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 text-body-sm"
                placeholder="En az ₺"
                type="number"
                readOnly
              />
              <span className="text-light-on-surface-variant">–</span>
              <input
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 text-body-sm"
                placeholder="En çok ₺"
                type="number"
                readOnly
              />
            </div>
          </div>
        </aside>

        <div className="col-span-9 flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between gap-gutter-md pb-gutter-md border-b border-light-outline-variant">
            <span
              className="font-body text-body-md text-light-on-surface-variant"
              id="product-count"
            >
              {list.length} ürün listeleniyor
            </span>
            <div className="flex items-center gap-gutter-sm">
              <label
                className="font-label text-label-md text-light-on-surface-variant"
                htmlFor="sort-select"
              >
                Sırala:
              </label>
              <select
                className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-2 font-label text-label-md text-light-on-surface focus:border-light-primary focus:ring-accent"
                id="sort-select"
              >
                <option value="featured">Önerilen</option>
                <option value="price-asc">Fiyat: Düşükten Yükseğe</option>
                <option value="price-desc">Fiyat: Yüksekten Düşüğe</option>
              </select>
            </div>
          </div>
          <div
            className="grid grid-cols-3 gap-gutter-lg items-stretch"
            id="product-grid"
          >
            <ProductGrid items={list} mode="Products" />
          </div>
        </div>
      </div>
    </main>
  );
}

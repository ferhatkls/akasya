import Link from "next/link";
import Form from "next/form";

import ProductGrid from "@/components/sections/ProductGrid";
import { catalog } from "@/lib/db";
import Catalog from "@/components/sections/Catalog";
import FilterToggle from "./FilterToggle";
const normalizeSearch = (value: string) =>
  value
    .toLocaleLowerCase("tr")
    .replaceAll("ı", "i")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const wordMatches = (haystack: string, word: string) => {
  if (haystack.includes(word)) return true;
  if (word.length < 3) return false;
  const last = word[word.length - 1];
  const softened: Record<string, string> = { k: "g", t: "d", p: "b", c: "c" };
  if (last === "k") {
    const stem = word.slice(0, -1);
    return haystack.includes(stem + "g") || haystack.includes(stem + "k");
  }
  return last in softened
    ? haystack.includes(word.slice(0, -1) + softened[last])
    : false;
};

export default async function Products({
  searchParams,
}: {
  searchParams: Promise<{
    kategori?: string;
    q?: string;
    min?: string;
    max?: string;
    stock?: string;
    sort?: string;
  }>;
}) {
  const {
    kategori: category = "",
    q = "",
    min = "",
    max = "",
    stock,
    sort = "",
  } = await searchParams;
  const { products, categories } = await catalog();
  const categoryNames = new Map(
    categories.map((c) => [c.slug, c.name + " " + c.slug]),
  );
  const terms = normalizeSearch(q).split(/\s+/).filter(Boolean);
  const list = products.filter((p) => {
    const searchable = normalizeSearch(
      [p.name, p.description, categoryNames.get(p.category) ?? p.category].join(
        " ",
      ),
    );
    return (
      (!category || p.category === category) &&
      (!stock || p.stock > 0) &&
      (!min || p.priceKurus >= Number(min) * 100) &&
      (!max || p.priceKurus <= Number(max) * 100) &&
      terms.every((t) => wordMatches(searchable, t))
    );
  });
  if (sort === "asc" || sort === "desc")
    list.sort(
      (a, b) => (a.priceKurus - b.priceKurus) * (sort === "asc" ? 1 : -1),
    );
  const activeFilters = [q.trim(), min, max, stock, sort].filter(Boolean).length;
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
          <FilterToggle activeCount={activeFilters}>
            <Form
              action="/urunler"
              className="customer space-y-3"
              key={JSON.stringify([q, category, stock, min, max, sort])}
            >
              {category && (
                <input type="hidden" name="kategori" value={category} />
              )}
              <label>
                Ürün ara
                <input
                  type="search"
                  defaultValue={q}
                  name="q"
                  placeholder="Ad veya açıklama"
                />
              </label>
              <label>
                En düşük fiyat (TL)
                <input
                  min="0"
                  type="number"
                  step=".01"
                  name="min"
                  defaultValue={min}
                />
              </label>
              <label>
                En yüksek fiyat (TL)
                <input
                  min="0"
                  type="number"
                  step=".01"
                  name="max"
                  defaultValue={max}
                />
              </label>
              <label>
                <input name="stock" type="checkbox" defaultChecked={!!stock} />{" "}
                Yalnızca stokta olanlar
              </label>
              <label>
                Sırala
                <select name="sort" defaultValue={sort}>
                  <option value="">Önerilen</option>
                  <option value="asc">Fiyat artan</option>
                  <option value="desc">Fiyat azalan</option>
                </select>
              </label>
              <button className="cta">Filtrele</button>{" "}
              {(activeFilters > 0 || Boolean(category)) && (
                <Link className="underline" href="/urunler">
                  Temizle
                </Link>
              )}
            </Form>
          </FilterToggle>
        </aside>

        <div className="col-span-9 flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between gap-gutter-md pb-gutter-md border-b border-light-outline-variant">
            <span
              className="font-body text-body-md text-light-on-surface-variant"
              id="product-count"
            >
              {list.length} ürün listeleniyor
            </span>
          </div>
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch"
            id="product-grid"
          >
            {!list.length && <p>Bu filtrelere uygun ürün bulunamadı.</p>}
            <ProductGrid items={list} mode="Products" />
          </div>
        </div>
      </div>
    </main>
  );
}

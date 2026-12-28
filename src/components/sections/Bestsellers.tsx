import Link from "next/link";

import ProductGrid from "@/components/sections/ProductGrid";
import { catalog } from "@/lib/db";
export default async function Bestsellers() {
  const HomeList = (await catalog()).products.filter((p) => p.featured);
  if (!HomeList.length) return null;
  return (
    <section className="homeFeatured">
      <div>
        <span className="flourLabel">Fırından seçtiklerimiz</span>
        <h2>Öne çıkanlar</h2>
        <div className="grid grid-cols-4 gap-gutter-lg items-stretch">
          <ProductGrid items={HomeList} mode="Home" />
        </div>
        <Link className="textLink" href="/urunler">
          Tüm ürünleri gör →
        </Link>
      </div>
    </section>
  );
}

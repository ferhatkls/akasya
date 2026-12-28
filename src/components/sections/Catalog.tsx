import Link from "next/link";
import { catalog } from "@/lib/db";
export default async function Catalog({ category }: { category: string }) {
  const { products, categories } = await catalog();
  return [{ slug: "", name: "Tümü" }, ...categories].map(({ slug, name }) => (
    <li key={slug}>
      <Link
        prefetch={false}
        className="block px-3 py-2 rounded-md hover:bg-cream aria-current:bg-soft-mint text-label-md"
        aria-current={slug === category ? "page" : undefined}
        href={slug ? "/urunler?kategori=" + slug : "/urunler"}
      >
        {name} ({products.filter((p) => !slug || p.category === slug).length})
      </Link>
    </li>
  ));
}

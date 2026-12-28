import Favorite from "@/components/ui/Favorite";
import { catalog } from "@/lib/db";
import Link from "next/link";
import { notFound } from "next/navigation";
import Add from "@/components/ui/Add";
import ProductGrid from "@/components/sections/ProductGrid";
export default async function Detail({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string }>;
}) {
  const { slug } = await searchParams,
    { products, categories } = await catalog();
  const p = slug ? products.find((i) => i.slug === slug) : products[0];
  if (!p) notFound();
  return (
    <main className="flex-1 max-w-[1280px] w-full mx-auto px-gutter-xl py-10">
      <Link href="/urunler">← Tüm ürünler</Link>
      <section className="grid md:grid-cols-2 items-center gap-10 my-10">
        <img
          className="w-full rounded-xl object-cover aspect-[5/4]"
          src={p.image}
          alt={p.name}
        />
        <div className="space-y-6">
          <Link
            className="bg-soft-mint rounded-full px-4 py-2 text-sm"
            href={"/urunler?kategori=" + p.category}
          >
            {categories.find((x) => x.slug === p.category)?.name}
          </Link>
          <h1 className="font-headline text-display-md">{p.name}</h1>
          <p>{p.description}</p>
          <strong className="block text-3xl">{p.price}</strong>
          <p>Stok: {p.stock}</p>
          <div className="flex gap-3">
            <Add {...p} label="Sepete ekle" />
            <Favorite id={p.id} />
          </div>
        </div>
      </section>
      <h2 className="font-headline text-3xl mb-5">Diğer lezzetler</h2>
      <div className="grid grid-cols-4 gap-5">
        <ProductGrid
          items={products.filter((x) => x.id !== p.id).slice(0, 4)}
          mode="Detail"
        />
      </div>
    </main>
  );
}

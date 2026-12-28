import { catalog } from "@/lib/db";
import Link from "next/link";
import Image from "next/image";
export default async function Categories() {
  const { categories, products } = await catalog();
  return (
    <section className="homeCategories">
      <span className="flourLabel">Akasya lezzetleri</span>
      <h2>Kategoriler</h2>
      <div className="categoryShelf">
        {categories.map(({ name, slug }) => {
          const image = (
            {
              ekmek: "akasya-ekmekleri",

              borek: "borek",
              pasta: "pasta",

              kurabiye: "kurabiye",
            } as Record<string, string>
          )[slug];
          const src = image
            ? "/images/categories/" + image + ".webp"
            : products.find((p) => p.category === slug)?.image;
          return (
            <Link
              key={slug}
              prefetch={false}
              href={"/urunler?kategori=" + slug}
              className="group flex flex-col items-center gap-gutter-sm text-center"
            >
              {src && (
                <Image
                  alt={name}
                  className="w-36 h-36 object-cover rounded-full border-2 p-1 border-light-outline-variant"
                  src={src}
                  width={320}
                  height={320}
                />
              )}
              <span className="text-title-md">{name}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

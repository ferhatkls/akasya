import { catalog } from "@/lib/db";
import Link from "next/link";
import Image from "next/image";
export default async function Categories() {
  const { categories, products } = await catalog();
  return (
    <section className="max-w-[1280px] mx-auto px-gutter-xl py-section reveal-on-scroll">
      <div className="flex items-end justify-between gap-gutter-md mb-gutter-xl">
        <div>
          <h2 className="font-headline text-headline-lg text-light-on-surface">
            Kategoriler
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Günün her saati için taze fırın çeşitlerimiz
          </p>
        </div>
        <Link
          className="font-label text-label-lg text-light-on-surface underline decoration-accent underline-offset-4 hover:text-accent"
          href="/urunler"
        >
          Tümünü Gör
        </Link>
      </div>
      <div className="grid grid-cols-6 gap-gutter-lg">
        {categories.map(({ name, slug }) => {
          const image = (
            {
              ekmek: "akasya-ekmekleri",
              "simit-pogaca": "simit-ve-pogaca",
              borek: "borek",
              pasta: "pasta",
              tatli: "tatli",
              kurabiye: "kurabiye",
            } as Record<string, string>
          )[slug];
          const src = image
            ? "/images/categories/" + image + ".webp"
            : products.find((p) => p.category === slug)?.image;
          return (
            <Link
              key={slug}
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

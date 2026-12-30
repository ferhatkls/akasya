import Image from "next/image";
import Link from "next/link";
import Add from "@/components/ui/Add";
import Favorite from "@/components/ui/Favorite";
import { catalog } from "@/lib/db";

export default async function Bestsellers({
  tag = "Fırından seçtiklerimiz",
  title = "Öne çıkanlar",
  linkLabel = "Tüm ürünleri gör →",
}: {
  tag?: string;
  title?: string;
  linkLabel?: string;
}) {
  const products = (await catalog()).products.filter((p) => p.featured);
  if (!products.length) return null;

  return (
    <section className="homeFeatured" aria-labelledby="featured-title">
      <div>
        <span className="flourLabel">{tag}</span>
        <h2 id="featured-title">{title}</h2>
        <div className="featuredShelf">
          {products.map((p, index) => (
            <article
              key={p.id}
              className={index === 0 ? "featuredLead" : "featuredRow"}
            >
              <Link prefetch={false} href={"/urun?slug=" + p.slug}>
                <div className="featuredPhoto">
                  <Image
                    fill
                    sizes={
                      index === 0 ? "(max-width: 900px) 90vw, 560px" : "145px"
                    }
                    src={p.image}
                    alt=""
                    className="object-cover"
                  />
                  {index === 0 && p.badge && <span>{p.badge}</span>}
                </div>
                <div className="featuredInfo">
                  <h3 className="font-headline">{p.name}</h3>
                  <p>{p.description}</p>
                </div>
              </Link>
              <div className="featuredFavorite">
                <Favorite id={p.id} />
              </div>
              <div className="featuredBuy">
                <strong>{p.price}</strong>
                <Add
                  id={p.id}
                  name={p.name}
                  stock={p.stock}
                  label={index === 0 ? "Sepete ekle" : "＋ Ekle"}
                />
              </div>
            </article>
          ))}
        </div>
        <Link className="textLink" href="/urunler">
          {linkLabel}
        </Link>
      </div>
    </section>
  );
}

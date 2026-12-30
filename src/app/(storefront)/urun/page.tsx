import { unstable_cache } from "next/cache";
import { blogOrigin } from "@/lib/blogMetadata";
import { orderStages, paymentStates } from "@/lib/order";
import Favorite from "@/components/ui/Favorite";
import { catalog, db } from "@/lib/db";
import Link from "next/link";
import { notFound } from "next/navigation";
import Add from "@/components/ui/Add";
import ProductGrid from "@/components/sections/ProductGrid";
const productReviews = unstable_cache(
  async (productId: string) => {
    const rows = await db.review.findMany({
      where: {
        hidden: false,
        item: {
          productId,
          order: {
            status: orderStages[4],
            OR: [
              { isTest: false, payment: paymentStates.paid },
              ...(process.env.NODE_ENV === "development"
                ? [{ isTest: true, payment: paymentStates.test }]
                : []),
            ],
          },
        },
      },
      select: {
        stars: true,
        body: true,
        createdAt: true,
        itemId: true,
        item: { select: { order: { select: { isTest: true } } } },
      },
      orderBy: { createdAt: "desc" },
    });
    return rows.map(({ createdAt, ...review }) => ({
      ...review,
      date: createdAt.toLocaleDateString("tr-TR", {
        timeZone: "Europe/Istanbul",
      }),
    }));
  },
  ["product-reviews", process.env.NODE_ENV],
  { tags: ["reviews"], revalidate: 60 },
);
type Props = { searchParams: Promise<{ slug?: string }> };
async function productFor({ searchParams }: Props) {
  const { slug } = await searchParams;
  const { products, categories } = await catalog();
  const p = slug ? products.find((i) => i.slug === slug) : products[0];
  if (!p) notFound();
  return { p, products, categories };
}
export async function generateMetadata(props: Props) {
  const { p } = await productFor(props);
  const title = p.metaTitle || p.name + " · Akasya Unlu Mamulleri";
  const description = p.metaDescription || p.description || p.name;
  const url = new URL("/urun?slug=" + encodeURIComponent(p.slug), blogOrigin)
    .href;
  const image = new URL(p.image, blogOrigin).href;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      title,
      description,
      url,
      locale: "tr_TR",
      siteName: "Akasya Unlu Mamulleri",
      images: [image],
    },
  };
}
export default async function Detail(props: Props) {
  const { p, products, categories } = await productFor(props);
  const reviews = await productReviews(p.id);
  const average = reviews.length
    ? (
        reviews.reduce((n, r) => n + r.stars, 0) / reviews.length
      ).toLocaleString("tr-TR", { maximumFractionDigits: 1 })
    : null;
  const verifiedReviews = reviews.filter((r) => !r.item.order.isTest);
  const productUrl = new URL(
    "/urun?slug=" + encodeURIComponent(p.slug),
    blogOrigin,
  ).href;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.metaDescription || p.description || p.name,
    image: new URL(p.image, blogOrigin).href,
    url: productUrl,
    brand: { "@type": "Brand", name: "Akasya Unlu Mamulleri" },
    offers: {
      "@type": "Offer",
      priceCurrency: "TRY",
      price: (p.priceKurus / 100).toFixed(2),
      availability:
        p.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      url: productUrl,
    },
    ...(verifiedReviews.length
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: Number(
              (
                verifiedReviews.reduce((n, r) => n + r.stars, 0) /
                verifiedReviews.length
              ).toFixed(1),
            ),
            reviewCount: verifiedReviews.length,
          },
        }
      : {}),
  };
  const details = [
    ["İçindekiler", p.ingredients],
    ["Alerjen bilgisi", p.allergens],
    ["Saklama koşulları", p.storage],
  ].filter(([, value]) => value);
  return (
    <main className="flex-1 max-w-[1280px] w-full mx-auto px-gutter-xl py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replaceAll("<", "\\u003c"),
        }}
      />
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
          <div className="flex gap-3">
            <Add {...p} label="Sepete ekle" />
            <Favorite id={p.id} />
          </div>
          {details.length > 0 && (
            <dl className="space-y-4 border-t pt-5">
              {details.map(([label, value]) => (
                <div key={label}>
                  <dt className="font-semibold">{label}</dt>
                  <dd className="whitespace-pre-line break-words mt-1">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>
      <section className="my-10 space-y-5 border-t pt-8">
        <h2 className="font-headline text-3xl">Müşteri yorumları</h2>
        {average ? (
          <strong>
            ★ {average} / 5 · {reviews.length} yorum
          </strong>
        ) : (
          <p>Henüz yorum yok.</p>
        )}
        <p>
          Ürünü teslim aldıysanız{" "}
          <Link className="underline" href="/hesabim?bolum=siparisler">
            Siparişlerim
          </Link>{" "}
          bölümünden değerlendirebilirsiniz.
        </p>
        {reviews.map((r) => (
          <article key={r.itemId} className="rounded-xl border p-5 bg-white">
            <div className="flex flex-wrap gap-3 items-center">
              <span
                aria-label={r.stars + " yıldız"}
                className="text-xl text-[#9c501e]"
              >
                {"★".repeat(r.stars)}
                {"☆".repeat(5 - r.stars)}
              </span>
              <b>
                {r.item.order.isTest
                  ? "Test siparişi"
                  : "Doğrulanmış alışveriş"}
              </b>
              <small>{r.date}</small>
            </div>
            <p className="mt-2 whitespace-pre-line break-words">{r.body}</p>
          </article>
        ))}
      </section>
      <h2 className="font-headline text-3xl mb-5">Diğer lezzetler</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <ProductGrid
          items={products.filter((x) => x.id !== p.id).slice(0, 4)}
          mode="Detail"
        />
      </div>
    </main>
  );
}

import { publishedPosts } from "@/lib/blog";
import { blogMetadata } from "@/lib/blogMetadata";
import Image from "next/image";
import Link from "next/link";

export async function generateMetadata() {
  const articles = await publishedPosts();
  return blogMetadata(
    "Fırın Blogu | Akasya Unlu Mamulleri",
    "Niksar’daki Akasya fırınından ekmek saklama önerileri, simitli kahvaltılar ve çay saati için sunum fikirleri.",
    "/blog",
    articles[0]?.image ?? "/images/products/ekmek/koy-ekmegi.webp",
  );
}
export default async function Blog() {
  const articles = await publishedPosts();
  return (
    <main className="mx-auto w-full max-w-[1200px] px-6 py-14 flex-1">
      <div className="text-center mb-10">
        <p className="text-xs tracking-widest text-[#973727] font-bold">
          AKASYA • BLOG
        </p>
        <h1 className="mt-3 text-4xl md:text-5xl">Fırından notlar</h1>
      </div>
      <div className="grid gap-9 md:grid-cols-3">
        {!articles.length && <p>Henüz yayınlanmış yazı yok.</p>}
        {articles.map((a) => (
          <article key={a.slug}>
            <Link className="group block" href={"/blog/" + a.slug}>
              <div className="overflow-hidden rounded-3xl">
                <Image
                  src={a.image}
                  alt=""
                  width={640}
                  height={480}
                  sizes="(max-width:767px) 92vw, 370px"
                  className="object-cover w-full aspect-[4/3] motion-safe:group-hover:scale-105"
                />
              </div>
              <p className="mt-5 text-sm text-[#973727] font-semibold">
                {a.category}
              </p>
              <h2 className="text-2xl leading-tight my-3">{a.title}</h2>
              <p className="text-[15px] leading-6">{a.excerpt}</p>
              <span className="inline-block mt-4 underline underline-offset-4 font-semibold">
                Yazıyı oku →
              </span>
            </Link>
          </article>
        ))}
      </div>
    </main>
  );
}

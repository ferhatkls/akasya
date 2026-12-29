import { publishedPost, publishedPosts } from "@/lib/blog";
import Markdown from "react-markdown";
import { blogMetadata, blogOrigin } from "@/lib/blogMetadata";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
type Props = { params: Promise<{ slug: string }> };
async function getArticle({ params }: Props) {
  const { slug } = await params;
  return (await publishedPost(slug)) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const a = await getArticle(props);
  return blogMetadata(
    a.title + " | Akasya",
    a.excerpt,
    "/blog/" + a.slug,
    a.image,
  );
}
export default async function Article(props: Props) {
  const a = await getArticle(props);
  const articles = await publishedPosts();
  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: a.title,
    description: a.excerpt,
    image: new URL(a.image, blogOrigin).href,
    mainEntityOfPage: new URL("/blog/" + a.slug, blogOrigin).href,
    inLanguage: "tr-TR",
    author: { "@type": "Organization", name: "Akasya Unlu Mamulleri" },
  };
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-12 flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
      <Link href="/blog" className="font-semibold text-[#973727]">
        ← Fırından notlar
      </Link>
      <article>
        <h1 className="text-4xl md:text-5xl my-5">{a.title}</h1>
        <p className="text-lg leading-7 mb-7">{a.excerpt}</p>
        <Image
          src={a.image}
          alt={a.category}
          width={900}
          height={480}
          sizes="(max-width:768px) 95vw, 720px"
          className="w-full aspect-[16/9] rounded-3xl object-cover"
        />
        <div className="my-8 leading-8 space-y-4 break-words [&_h2]:text-2xl [&_h2]:pt-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:underline">
          <Markdown
            skipHtml
            allowedElements={[
              "h2",
              "h3",
              "p",
              "a",
              "em",
              "strong",
              "ul",
              "ol",
              "li",
              "blockquote",
              "br",
              "code",
            ]}
            unwrapDisallowed
          >
            {a.content}
          </Markdown>
        </div>
        <Link
          href="/urunler"
          className="inline-block rounded-full bg-light-primary text-cream px-6 py-3"
        >
          Ürünleri keşfet →
        </Link>
      </article>
      {articles.length > 1 && (
        <nav aria-label="Diğer yazılar" className="mt-10 border-t pt-7">
          <h2 className="text-xl mb-3">Diğer yazılar</h2>
          {articles
            .filter((item) => item.slug !== a.slug)
            .map((item) => (
              <Link
                className="block py-2 underline underline-offset-4"
                key={item.slug}
                href={"/blog/" + item.slug}
              >
                {item.title}
              </Link>
            ))}
        </nav>
      )}
    </main>
  );
}

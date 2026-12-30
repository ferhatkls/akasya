import type { MetadataRoute } from "next";
import { publishedPosts } from "@/lib/blog";
import { blogOrigin } from "@/lib/blogMetadata";
import { catalog } from "@/lib/db";
import { legalSlugs } from "@/lib/site-pages";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, { products }] = await Promise.all([
    publishedPosts(),
    catalog(),
  ]);
  const paths = [
    "/",
    "/urunler",
    "/hakkimizda",
    "/subemiz",
    "/sss",
    "/iletisim",
    "/blog",
    ...legalSlugs.map((slug) => "/yasal/" + slug),
    ...articles.map((a) => "/blog/" + a.slug),
    ...products.map((p) => "/urun?slug=" + encodeURIComponent(p.slug)),
  ];
  return paths.map((path) => ({
    url: new URL(path, blogOrigin).href,
  }));
}

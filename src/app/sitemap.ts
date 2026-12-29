import type { MetadataRoute } from "next";
import { publishedPosts } from "@/lib/blog";
import { blogOrigin } from "@/lib/blogMetadata";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await publishedPosts();
  return ["/blog", ...articles.map((a) => "/blog/" + a.slug)].map((path) => ({
    url: new URL(path, blogOrigin).href,
  }));
}

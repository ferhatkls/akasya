import type { MetadataRoute } from "next";
import { articles } from "@/lib/storeContent";
import { blogOrigin } from "@/lib/blogMetadata";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/blog", ...articles.map((a) => "/blog/" + a.slug)].map((path) => ({
    url: new URL(path, blogOrigin).href,
  }));
}

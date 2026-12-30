import { unstable_cache } from "next/cache";
import { cache } from "react";
import { db } from "./db";
export const publishedPosts = cache(
  unstable_cache(
    async () =>
      db.blogPost.findMany({
        where: { live: true },
        orderBy: [{ createdAt: "desc" }, { id: "asc" }],
        select: {
          title: true,
          slug: true,
          image: true,
          category: true,
          excerpt: true,
        },
      }),
    ["blog-index"],
    { tags: ["blog"], revalidate: 300 },
  ),
);
export const publishedPost = cache(
  unstable_cache(
    async (slug: string) =>
      db.blogPost.findFirst({
        where: { slug, live: true },
        select: {
          title: true,
          slug: true,
          image: true,
          category: true,
          excerpt: true,
          content: true,
        },
      }),
    ["blog-post"],
    { tags: ["blog"], revalidate: 300 },
  ),
);

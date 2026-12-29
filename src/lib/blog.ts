import { cache } from "react";
import { db } from "./db";
export const publishedPosts = cache(() =>
  db.blogPost.findMany({
    where: { live: true },
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    select: {
      title: true,
      slug: true,
      image: true,
      category: true,
      excerpt: true,
      updatedAt: true,
    },
  }),
);
export const publishedPost = cache((slug: string) =>
  db.blogPost.findFirst({ where: { slug, live: true } }),
);

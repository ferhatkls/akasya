import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import {
  defaultHomeContent,
  legalSlugs,
  pageLabels,
  type Faq,
  type HomeContent,
} from "@/lib/site-pages";
import { pageImages } from "./page-images";
import PageEditor from "./PageEditor";

export default async function SitePages() {
  await requireAdmin();
  const [pages, images] = await Promise.all([
    db.sitePage.findMany(),
    pageImages(),
  ]);
  return (
    <PageEditor
      images={images}
      pages={[...Object.keys(pageLabels), ...legalSlugs].map((slug) => {
        const page = pages.find((p) => p.slug === slug);
        const fields = (page?.data ?? {}) as Record<string, string>;
        const homeData =
          slug === "anasayfa"
            ? {
                ...defaultHomeContent,
                ...(page?.data as Partial<HomeContent> | undefined),
              }
            : undefined;
        return {
          slug,
          title: pageLabels[slug] ?? fields.title,
          version: page?.version ?? 0,
          fields: slug === "sss" || slug === "anasayfa" ? {} : fields,
          questions:
            slug === "sss"
              ? ((page?.data as { questions: Faq[] } | undefined)?.questions ??
                [])
              : [],
          home: homeData,
          legal: legalSlugs.includes(slug),
        };
      })}
    />
  );
}

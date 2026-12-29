import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { legalSlugs, pageLabels, type Faq } from "@/lib/site-pages";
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
        const page = pages.find((p) => p.slug === slug)!;
        const fields = page.data as Record<string, string>;
        return {
          slug,
          title: pageLabels[slug] ?? fields.title,
          version: page.version,
          fields: slug === "sss" ? {} : fields,
          questions:
            slug === "sss" ? (page.data as { questions: Faq[] }).questions : [],
          legal: legalSlugs.includes(slug),
        };
      })}
    />
  );
}

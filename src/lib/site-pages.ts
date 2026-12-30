import { unstable_cache } from "next/cache";
import "server-only";
import { cache } from "react";
import { db } from "./db";
export const legalSlugs = [
  "kvkk",
  "gizlilik",
  "cerezler",
  "mesafeli-satis",
  "iptal-iade",
];
export const pageLabels: Record<string, string> = {
  hakkimizda: "Hakkımızda",
  subemiz: "Şubemiz",
  iletisim: "İletişim",
  sss: "Sık sorulan sorular",
};
export type Faq = {
  question: string;
  answer: string;
  href: string;
  label: string;
};
const pageData = unstable_cache(
  async (slug: string) => {
    const row = await db.sitePage.findUniqueOrThrow({ where: { slug } });
    return row.data;
  },
  ["site-page"],
  { tags: ["site-pages"], revalidate: 300 },
);
export const sitePage = cache(
  async (slug: string) => (await pageData(slug)) as Record<string, string>,
);
export const questionsForPage = cache(async () => {
  const data = await pageData("sss");
  return (data as { questions: Faq[] }).questions;
});
export const legalLinks = cache(
  unstable_cache(
    async () => {
      const rows = await db.$queryRaw<
        { slug: string; title: string }[]
      >`SELECT "slug", "data"->>'title' AS title FROM "SitePage" WHERE "data" ? 'body'`;
      return legalSlugs.flatMap((slug) =>
        rows.filter((row) => row.slug === slug),
      );
    },
    ["legal-links"],
    { tags: ["site-pages"], revalidate: 300 },
  ),
);
export const bakeryInfo = cache(async () => {
  const c = await sitePage("iletisim");
  const phone = c.phone.replace(/\D/g, "");
  return {
    title: c.title,
    intro: c.intro,
    returnsTitle: c.returnsTitle,
    returnsIntro: c.returnsIntro,
    phone: c.phone,
    address: c.address,
    google: c.google,
    handle: c.instagram,
    tel:
      "tel:+" +
      (phone.length === 10
        ? "90" + phone
        : phone.length === 11
          ? "9" + phone
          : phone),
    instagram: "https://www.instagram.com/" + c.instagram + "/",
    directions:
      "https://www.google.com/maps/dir/?api=1&destination=" +
      encodeURIComponent("Akasya Unlu Mamulleri, " + c.address),
  };
});

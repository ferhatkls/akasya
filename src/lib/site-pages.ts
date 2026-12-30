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
  anasayfa: "Ana Sayfa",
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
export type HeroSlide = {
  tag: string;
  title: string;
  accent: string;
  text: string;
  image: string;
  alt: string;
  href: string;
  button: string;
};
export type HomeContent = {
  slides: HeroSlide[];
  categoriesTag: string;
  categoriesTitle: string;
  featuredTag: string;
  featuredTitle: string;
  featuredLinkLabel: string;
  seasonalTag: string;
  seasonalButton: string;
  storyTag: string;
  storyTitle: string;
  story1Title: string;
  story1Text: string;
  story2Title: string;
  story2Text: string;
  story3Title: string;
  story3Text: string;
  story4Title: string;
  story4Text: string;
  storyLinkLabel: string;
  visitTag: string;
  visitTitle: string;
  visitButton: string;
  visitLinkLabel: string;
};
export const defaultHomeContent: HomeContent = {
  slides: [
    {
      tag: "Niksar • Tokat",
      title: "Fırından sıcak,",
      accent: "sofrada taze.",
      text: "Taş fırın ekmekleri, çıtır simitler ve el açması böreklerle kahvaltıya yer açın.",
      image: "/images/products/simit/susamli-simit.webp",
      alt: "Çay ve susamlı simitlerle kahvaltı sofrası",
      href: "/urunler",
      button: "Ürünleri keşfet",
    },
    {
      tag: "Taş fırından",
      title: "Çıtır kabuk,",
      accent: "yumuşak iç.",
      text: "Bir dilim ekmeğin kokusuyla başlayan sabahlar için ekşi mayalı ekmeklerimizi keşfedin.",
      image: "/images/products/ekmek/koy-ekmegi.webp",
      alt: "Unlu tezgâhta ekşi mayalı köy ekmeği",
      href: "/urunler?kategori=ekmek",
      button: "Ekmeklere göz at",
    },
    {
      tag: "Akasya pastanesi",
      title: "Kutlamaya",
      accent: "tatlı bir dilim.",
      text: "Doğum günleri, aile buluşmaları ve birlikte kesilen ilk dilimin hatırına…",
      image: "/images/products/pasta/kayisili-pasta.webp",
      alt: "Meyvelerle süslenmiş kutlama pastası",
      href: "/urunler?kategori=pasta",
      button: "Pastaları incele",
    },
  ],
  categoriesTag: "Akasya lezzetleri",
  categoriesTitle: "Kategoriler",
  featuredTag: "Fırından seçtiklerimiz",
  featuredTitle: "Öne çıkanlar",
  featuredLinkLabel: "Tüm ürünleri gör →",
  seasonalTag: "Mevsimlik Seçki",
  seasonalButton: "Hemen İncele",
  storyTag: "Bizim hikâyemiz",
  storyTitle: "Bengiler’in mahalle fırını",
  story1Title: "Ekşi maya",
  story1Text: "Ekmeğin lezzeti, hamurun dinlendiği saatlerde başlar.",
  story2Title: "Taş fırın",
  story2Text:
    "Sofrada ekmeği böldüğünüzde duyduğunuz o çıtırtı, taş fırından gelir.",
  story3Title: "El açması börekler",
  story3Text: "Kat kat açılan yufkalar, kahvaltıda çayın yanına hazır.",
  story4Title: "Tatlı molalar",
  story4Text: "Bir kutu kurabiyeden kutlama pastasına, paylaştıkça güzel.",
  storyLinkLabel: "Akasya’yı tanıyın →",
  visitTag: "Akasya’ya uğrayın",
  visitTitle: "Niksar’da bizi bulun",
  visitButton: "Yol tarifi al",
  visitLinkLabel: "Bize ulaşın →",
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
export const homePage = cache(async (): Promise<HomeContent> => {
  try {
    const data = (await pageData("anasayfa")) as Partial<HomeContent>;
    return {
      ...defaultHomeContent,
      ...data,
      slides:
        Array.isArray(data.slides) && data.slides.length
          ? data.slides
          : defaultHomeContent.slides,
    };
  } catch {
    return defaultHomeContent;
  }
});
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

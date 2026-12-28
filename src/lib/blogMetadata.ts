import type { Metadata } from "next";
const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const blogOrigin =
  process.env.SITE_URL ||
  (domain ? "https://" + domain : "https://akasya-nine.vercel.app");
export function blogMetadata(
  title: string,
  description: string,
  path: string,
  image: string,
): Metadata {
  const live = process.env.VERCEL_ENV === "production";
  const url = new URL(path, blogOrigin).href;
  return {
    title,
    description,
    robots: { index: live, follow: live },
    alternates: { canonical: url },
    openGraph: {
      type: path === "/blog" ? "website" : "article",
      title,
      description,
      url,
      locale: "tr_TR",
      siteName: "Akasya Unlu Mamulleri",
      images: [new URL(image, blogOrigin).href],
    },
  };
}

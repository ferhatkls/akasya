"use server";
import { uploadedImage } from "@/lib/storage";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { headers } from "next/headers";
import { revalidatePath, updateTag } from "next/cache";
import { legalSlugs, pageLabels } from "@/lib/site-pages";
import { pageImages } from "./page-images";

export async function savePage(form: FormData) {
  await requireAdmin();
  if ((await headers()).get("origin") !== "http://localhost:3188")
    return "Yerel erişim gerekli.";
  const text = (key: string) => String(form.get(key) ?? "").trim();
  const slug = text("slug");
  if (!Object.hasOwn(pageLabels, slug) && !legalSlugs.includes(slug))
    return "Geçersiz sayfa.";
  const current = await db.sitePage.findUniqueOrThrow({ where: { slug } });
  const version = current.version;
  if (String(version) !== text("version"))
    return "Sayfa başka bir oturumda değişti. Kaydetmeden önce yenileyin.";
  let data;
  if (slug === "sss") {
    const questions = form.getAll("question").map((q, i) => ({
      question: String(q).trim(),
      answer: text("answer" + i),
      href: text("href" + i),
      label: text("label" + i),
    }));
    if (
      questions.some(
        (q) =>
          !q.question ||
          !q.answer ||
          q.question.length > 300 ||
          q.answer.length > 3000 ||
          q.label.length > 100 ||
          !!q.href !== !!q.label ||
          (q.href && !/^\/(?!\/)[^\s\\]{0,300}$/.test(q.href)),
      )
    )
      return "Soru ve yanıt gerekli. Bağlantı ekliyorsanız / ile başlayan site adresini ve bağlantı metnini birlikte girin.";
    if (
      new Set(questions.map((q) => q.question.toLocaleLowerCase("tr"))).size !==
      questions.length
    )
      return "Aynı soru birden fazla eklenemez.";
    data = { questions };
  } else {
    const fields: Record<string, string> = {};
    const images = await pageImages();
    for (const key of Object.keys(current.data as object)) {
      const value = text(key);
      if (!value || value.length > (key === "body" ? 60000 : 3000))
        return "Boş veya çok uzun bir alan var.";
      if (
        key.startsWith("image") &&
        !images.includes(value) &&
        !uploadedImage(value)
      )
        return "Katalogdan görsel seçin.";
      fields[key] = value;
    }
    if (slug === "iletisim") {
      const digits = fields.phone.replace(/\D/g, "");
      if (
        !/^\+?[\d ()-]+$/.test(fields.phone) ||
        !/^(?:0|90)?[1-9]\d{9}$/.test(digits)
      )
        return "Geçerli bir Türkiye telefon numarası girin.";
      fields.instagram = fields.instagram.replace(/^@/, "");
      if (!/^[a-z0-9._]{1,30}$/i.test(fields.instagram))
        return "Instagram kullanıcı adını kontrol edin.";
      if (
        !/^https:\/\/(share\.google|maps\.app\.goo\.gl|(?:www\.|maps\.)?google\.com(?:\.tr)?)\//i.test(
          fields.google,
        )
      )
        return "Google Haritalar bağlantısını kontrol edin.";
    }
    if (legalSlugs.includes(slug)) {
      const body = fields.body.replaceAll("\r\n", "\n");
      if (
        !body.startsWith("## ") ||
        body
          .split(/^## /m)
          .slice(1)
          .some((block) => !/^\S[^\n]*\n[\s\S]*\S$/.test(block.trim()))
      )
        return "Her bölümde ## ile başlayan bir başlık ve altında metin olmalı.";
      fields.body = body;
    }
    data = fields;
  }
  const result = await db.sitePage.updateMany({
    where: { slug, version },
    data: { data, version: { increment: 1 } },
  });
  if (!result.count) return "Sayfa değişti. Yenileyip tekrar deneyin.";
  updateTag("site-pages");
  revalidatePath("/admin/sayfalar");
  if (slug === "iletisim" || legalSlugs.includes(slug))
    revalidatePath("/", "layout");
  else revalidatePath("/" + slug);
  return "";
}

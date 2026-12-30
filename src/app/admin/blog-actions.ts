"use server";
import { catalogImage } from "@/lib/storage";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { headers } from "next/headers";
import { revalidatePath, updateTag } from "next/cache";

export async function writePost(form: FormData) {
  await requireAdmin();
  if ((await headers()).get("origin") !== "http://localhost:3188")
    return { error: "Yerel erişim gerekli." };
  const value = (key: string) => String(form.get(key) ?? "").trim();
  const id = value("id"),
    remove = value("action") === "remove";
  const data = {
    title: value("title"),
    slug: value("slug"),
    content: value("content"),
    category: value("category"),
    excerpt: value("excerpt"),
    image: value("image"),
    live: form.has("live"),
  };
  if (!remove) {
    if (
      !data.title ||
      !data.content ||
      !data.category ||
      !data.excerpt ||
      !/^([a-z0-9]+-)*[a-z0-9]+$/.test(data.slug)
    )
      return {
        error:
          "Başlık, adres, kategori, özet ve içerik alanlarını kontrol edin.",
      };
    if (
      data.title.length > 180 ||
      data.slug.length > 180 ||
      data.category.length > 80 ||
      data.excerpt.length > 320 ||
      data.content.length > 50000
    )
      return { error: "İçerik alanları izin verilen uzunluğu aşıyor." };
    if (!catalogImage(data.image))
      return { error: "Bir kapak görseli seçin." };
  }
  let saved = "";
  try {
    if (id) {
      const where = { id, updatedAt: new Date(value("version")) };
      const result = remove
        ? await db.blogPost.deleteMany({ where })
        : await db.blogPost.updateMany({ where, data });
      if (!result.count)
        return { error: "Yazı başka bir oturumda değişti. Sayfayı yenileyin." };
      if (!remove) saved = id;
    } else if (!remove) saved = (await db.blogPost.create({ data })).id;
    else return { error: "Silinecek yazı bulunamadı." };
  } catch (e) {
    return {
      error:
        (e as { code?: string }).code === "P2002"
          ? "Bu yazı adresi kullanımda."
          : "İşlem tamamlanamadı. Tekrar deneyin.",
    };
  }
  updateTag("blog");
  revalidatePath("/admin/blog");
  revalidatePath("/blog", "layout");
  revalidatePath("/sitemap.xml");
  return { saved };
}

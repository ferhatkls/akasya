"use server";
import { requireAdmin } from "@/lib/admin";
import { headers } from "next/headers";
import { revalidatePath, updateTag } from "next/cache";
import { catalogTag, db } from "@/lib/db";
export async function saveCatalog(data: FormData) {
  await requireAdmin();
  if ((await headers()).get("origin") !== "http://localhost:3188")
    throw Error("Yerel erişim gerekli");
  const get = (key: string) => String(data.get(key) ?? "").trim();
  const id = get("id"),
    mode = get("mode"),
    name = get("name"),
    slug =
      get("slug") ||
      name
        .toLocaleLowerCase("tr")
        .replaceAll("ı", "i")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
  const valid = (s: string) => /^\d{1,7}$/.test(s);
  try {
    if (mode === "visibility") {
      await db.product.update({
        where: { id },
        data: { active: get("active") === "true" },
      });
    } else {
      if (!name || !/^[-a-z0-9]+$/.test(slug) || !valid(get("position")))
        return "Ad, adres ve sıra alanlarını kontrol edin.";
      const base = { name, slug, position: Number(get("position")) };
      if (mode === "category") {
        if (id) await db.category.update({ where: { id }, data: base });
        else await db.category.create({ data: base });
      } else if (mode === "product") {
        const image = get("image"),
          price = get("price").replace(",", ".");
        if (!/^\d{1,7}(\.\d{1,2})?$/.test(price) || !valid(get("stock")))
          return "Fiyat veya stok geçersiz.";
        if (!/^\/images\/[a-zA-Z0-9_/-]+\.(webp|png|jpe?g)$/.test(image))
          return "Katalogdan görsel seçin.";
        const values = {
          ...base,
          image,
          priceKurus: Math.round(Number(price) * 100),
          categoryId: get("category"),
          description: get("description"),
          stock: Number(get("stock")),
          active: data.has("active"),
          featured: data.has("featured"),
          seasonal: data.has("seasonal"),
          badge: get("badge") || null,
        };
        if (id) await db.product.update({ where: { id }, data: values });
        else await db.product.create({ data: values });
      } else return "Geçersiz işlem.";
    }
  } catch (e) {
    return (e as { code?: string }).code === "P2002"
      ? "Bu adres zaten kullanılıyor."
      : "Kayıt güncellenemedi. Alanları kontrol edin.";
  }
  updateTag(catalogTag);
  revalidatePath("/admin", "layout");
  return "";
}

"use server";
import { catalogImage } from "@/lib/storage";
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
    if (mode === "delete-category") {
      if (!id || !name || !get("slug")) return "Kategori bilgileri eksik.";
      const target = get("target"),
        action = get("action");
      const ids = data.getAll("productId").map(String);
      if (
        ids.length
          ? !["move", "archive", "delete"].includes(action)
          : action !== "empty"
      )
        return "Ürünler için bir işlem seçin.";
      if (action === "move" && (!target || target === id))
        return "Farklı bir hedef kategori seçin.";
      await db.$transaction(
        async (tx) => {
          const source = await tx.category.findFirst({
            where: { id, name, slug },
            select: { products: { select: { id: true } } },
          });
          if (
            !source ||
            source.products.length !== ids.length ||
            source.products.some((p) => !ids.includes(p.id))
          )
            throw new Error("changed");
          if (action === "move") {
            await tx.category.findUniqueOrThrow({ where: { id: target } });
            const moved = await tx.product.updateMany({
              where: { categoryId: id, id: { in: ids } },
              data: { categoryId: target },
            });
            if (moved.count !== ids.length) throw new Error("changed");
          }
          if (action === "archive") {
            const archived = await tx.product.updateMany({
              where: { categoryId: id, id: { in: ids } },
              data: { active: false, categoryId: null },
            });
            if (archived.count !== ids.length) throw new Error("changed");
          }
          if (action === "delete") {
            const deleted = await tx.product.deleteMany({
              where: {
                categoryId: id,
                id: { in: ids },
                orderItems: { none: {} },
              },
            });
            if (deleted.count !== ids.length) throw new Error("order-history");
          }
          await tx.category.delete({ where: { id, products: { none: {} } } });
        },
        { isolationLevel: "Serializable", timeout: 15000 },
      );
    } else if (mode === "home-visibility") {
      await db.category.update({
        where: { id },
        data: { showOnHome: get("showOnHome") === "true" },
      });
    } else if (mode === "visibility") {
      await db.product.update({
        where: { id, categoryId: { not: null } },
        data: { active: get("active") === "true" },
      });
    } else {
      if (!name || !/^[-a-z0-9]+$/.test(slug) || !valid(get("position")))
        return "Ad, adres ve sıra alanlarını kontrol edin.";
      const base = { name, slug, position: Number(get("position")) };
      if (mode === "category") {
        const image = get("image") || null;
        if (image && !catalogImage(image))
          return "Geçerli bir kategori görseli seçin.";
        const category = { ...base, image, showOnHome: data.has("showOnHome") };
        if (id) await db.category.update({ where: { id }, data: category });
        else await db.category.create({ data: category });
      } else if (mode === "product") {
        const image = get("image"),
          price = get("price").replace(",", ".");
        if (!/^\d{1,7}(\.\d{1,2})?$/.test(price) || !valid(get("stock")))
          return "Fiyat veya stok geçersiz.";
        if (!catalogImage(image)) return "Katalogdan görsel seçin.";
        const details = {
          ingredients: get("ingredients") || null,
          allergens: get("allergens") || null,
          storage: get("storage") || null,
          metaTitle: get("metaTitle") || null,
          metaDescription: get("metaDescription") || null,
        };
        if (
          (details.ingredients?.length ?? 0) > 3000 ||
          (details.allergens?.length ?? 0) > 1000 ||
          (details.storage?.length ?? 0) > 1500 ||
          (details.metaTitle?.length ?? 0) > 160 ||
          (details.metaDescription?.length ?? 0) > 320
        )
          return "Ürün bilgileri için karakter sınırını kontrol edin.";
        const values = {
          ...details,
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
        if (id) {
          const original = get("originalStock");
          if (!valid(original)) return "Ürün sayfasını yenileyin.";
          const saved = await db.product.updateMany({
            where: { id, stock: Number(original) },
            data: values,
          });
          if (!saved.count)
            return "Stok değişti. Güncel stoğu kontrol etmek için sayfayı yenileyin.";
        } else await db.product.create({ data: values });
      } else return "Geçersiz işlem.";
    }
  } catch (e) {
    if (e instanceof Error && e.message === "order-history")
      return "Bu kategoride sipariş geçmişi olan ürünler var. Hiçbir kayıt silinmedi. Ürünleri taşıyabilir veya yayından kaldırabilirsiniz.";
    if (mode === "delete-category")
      return "Kategori silinemedi. Kategoriler veya ürünler değişmiş olabilir. Listeyi yenileyip tekrar deneyin.";
    return (e as { code?: string }).code === "P2002"
      ? "Bu adres zaten kullanılıyor."
      : "Kayıt güncellenemedi. Alanları kontrol edin.";
  }
  updateTag(catalogTag);
  revalidatePath("/");
  revalidatePath("/admin", "layout");
  return "";
}

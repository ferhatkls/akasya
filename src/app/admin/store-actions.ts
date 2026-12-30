"use server";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { headers } from "next/headers";
import { revalidatePath, updateTag } from "next/cache";
export async function saveStore(_: string, form: FormData) {
  await requireAdmin();
  if ((await headers()).get("origin") !== "http://localhost:3188")
    return "Yerel erişim gerekli.";
  const announcement = String(form.get("announcement") ?? "").trim();
  const showAnnouncement = form.has("showAnnouncement");
  const low = String(form.get("lowStock") ?? "");
  const version = String(form.get("version") ?? "");
  if (!/^\d{1,7}$/.test(low) || !/^\d+$/.test(version))
    return "Stok sınırı için sıfır veya pozitif bir tam sayı girin.";
  if ((showAnnouncement && !announcement) || announcement.length > 180)
    return "Duyuru açıkken 1–180 karakterlik bir metin girin.";
  const result = await db.storeSettings.updateMany({
    where: { id: 1, version: Number(version) },
    data: {
      announcement,
      showAnnouncement,
      lowStock: Number(low),
      version: { increment: 1 },
    },
  });
  if (!result.count)
    return "Ayarlar değişti. Sayfayı yenileyip tekrar deneyin.";
  updateTag("store-settings");
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
  return "Duyuru ve stok ayarları kaydedildi.";
}

"use server";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

export async function saveShipping(_: string, form: FormData) {
  await requireAdmin();
  if ((await headers()).get("origin") !== "http://localhost:3188")
    return "Yerel erişim gerekli.";
  function amount(key: string) {
    const raw = String(form.get(key) ?? "")
      .trim()
      .replace(",", ".");
    if (!raw && key === "freeFrom") return null;
    if (!/^\d{1,7}(\.\d{1,2})?$/.test(raw)) return NaN;
    return Math.round(Number(raw) * 100);
  }
  const minimumKurus = amount("minimum"),
    feeKurus = amount("fee"),
    freeFromKurus = amount("freeFrom");
  if (
    minimumKurus === null ||
    feeKurus === null ||
    [minimumKurus, feeKurus, freeFromKurus].some(Number.isNaN)
  )
    return "Negatif olmayan tutarları en fazla iki ondalık basamakla girin.";
  await db.shippingSettings.update({
    where: { id: 1 },
    data: { minimumKurus, feeKurus, freeFromKurus },
  });
  revalidatePath("/admin/ayarlar");
  revalidatePath("/sepet");
  revalidatePath("/odeme");
  return "Kargo ve sipariş ayarları kaydedildi.";
}

"use server";
import { requireAdmin } from "@/lib/admin";
import { catalogTag, db } from "@/lib/db";
import { revalidatePath, updateTag } from "next/cache";
import { headers } from "next/headers";
export async function saveStock(data: FormData) {
  await requireAdmin();
  if ((await headers()).get("origin") !== "http://localhost:3188")
    throw Error("Yerel erişim gerekli");
  const id = String(data.get("id")),
    raw = String(data.get("stock"));
  if (!/^\d{1,7}$/.test(raw)) throw Error("Geçersiz stok");
  await db.product.update({ where: { id }, data: { stock: Number(raw) } });
  updateTag(catalogTag);
  revalidatePath("/admin", "layout");
}

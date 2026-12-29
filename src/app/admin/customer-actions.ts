"use server";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";

export async function manageCustomer(_: string, form: FormData) {
  await requireAdmin();
  if ((await headers()).get("origin") !== "http://localhost:3188")
    return "Yerel erişim gerekli.";
  const id = String(form.get("id") ?? "");
  const action = form.get("action");
  if (!id) return "Müşteri seçilmedi.";
  try {
    if (action === "note") {
      const adminNote = String(form.get("note") ?? "").trim();
      if (adminNote.length > 2000)
        return "Not en fazla 2000 karakter olabilir.";
      await db.customer.update({
        where: { id },
        data: { adminNote },
        select: { id: true },
      });
    } else if (action === "activate" || action === "deactivate") {
      const active = action === "activate";
      await db.$transaction(
        async (tx) => {
          await tx.customer.update({
            where: { id, active: !active },
            data: { active },
            select: { id: true },
          });
          if (!active)
            await tx.customerSession.deleteMany({ where: { customerId: id } });
        },
        { timeout: 15000 },
      );
    } else return "Geçersiz işlem.";
  } catch {
    return "Değişiklik kaydedilemedi. Sayfayı yenileyip tekrar deneyin.";
  }
  revalidatePath("/admin/musteriler");
  return action === "note"
    ? "Yönetici notu kaydedildi."
    : action === "activate"
      ? "Hesap etkinleştirildi."
      : "Hesap pasife alındı ve oturumlar kapatıldı.";
}

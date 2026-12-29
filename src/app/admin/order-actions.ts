"use server";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { orderStages, paymentStates } from "@/lib/order";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

export async function advanceOrder(_: string, data: FormData) {
  await requireAdmin();
  if ((await headers()).get("origin") !== "http://localhost:3188")
    return "Yerel erişim gerekli.";
  const number = String(data.get("number") ?? "");
  const status = String(data.get("status") ?? "");
  const index = orderStages.findIndex((s) => s === status);
  if (!number || index < 0 || index === orderStages.length - 1)
    return "Bu aşamadan sonra yeni bir durum yok.";
  const result = await db.order.updateMany({
    where: {
      number,
      status,
      payment: { in: [paymentStates.test, paymentStates.paid] },
    },
    data: { status: orderStages[index + 1] },
  });
  revalidatePath("/admin", "layout");
  revalidatePath("/hesabim");
  return result.count
    ? ""
    : "Sipariş güncellenemedi. Güncel durumu ve ödeme bilgisini kontrol edin.";
}

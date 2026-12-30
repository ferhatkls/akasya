"use server";
import { db } from "@/lib/db";
import { requireCustomer } from "@/lib/customer";
import { requireAdmin } from "@/lib/admin";
import { orderStages, paymentStates } from "@/lib/order";
import { headers } from "next/headers";
import { revalidatePath, updateTag } from "next/cache";
function refreshReviews() {
  updateTag("reviews");
  revalidatePath("/urun");
  revalidatePath("/hesabim");
  revalidatePath("/admin/yorumlar");
}
export async function publishReview(_: string, form: FormData) {
  const user = await requireCustomer();
  const itemId = String(form.get("item") ?? "");
  const stars = Number(form.get("stars"));
  const body = String(form.get("body") ?? "").trim();
  if (
    !Number.isInteger(stars) ||
    stars < 1 ||
    stars > 5 ||
    !body ||
    body.length > 1500
  )
    return "1–5 yıldız seçip en fazla 1500 karakterlik bir yorum yazın.";
  try {
    const item = await db.orderItem.findFirst({
      where: {
        id: itemId,
        order: {
          customerId: user.id,
          status: orderStages[4],
          OR: [
            { isTest: false, payment: paymentStates.paid },
            ...(process.env.NODE_ENV === "development"
              ? [{ isTest: true, payment: paymentStates.test }]
              : []),
          ],
        },
      },
      select: { id: true },
    });
    if (!item)
      return "Yalnızca teslim aldığınız ürünleri değerlendirebilirsiniz.";
    await db.review.create({ data: { itemId, stars, body } });
  } catch (e) {
    return (e as { code?: string }).code === "P2002"
      ? "Bu siparişteki ürünü zaten değerlendirdiniz."
      : "Yorum kaydedilemedi. Lütfen tekrar deneyin.";
  }
  refreshReviews();
  return "";
}
export async function moderateReview(_: string, form: FormData) {
  await requireAdmin();
  if ((await headers()).get("origin") !== "http://localhost:3188")
    return "Yerel erişim gerekli.";
  const mode = form.get("mode");
  if (mode !== "hide" && mode !== "show") return "Geçersiz işlem.";
  const hidden = mode === "hide";
  const result = await db.review.updateMany({
    where: { itemId: String(form.get("item") ?? ""), hidden: !hidden },
    data: { hidden },
  });
  refreshReviews();
  return result.count ? "" : "Yorum durumu değişti. Listeyi kontrol edin.";
}

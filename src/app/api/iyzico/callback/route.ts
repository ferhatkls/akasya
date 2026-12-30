import { orderNotice } from "@/lib/customer-mail";
import { revalidatePath, revalidateTag } from "next/cache";
import { localCheckout } from "@/lib/checkout";
import { hash } from "@/lib/customer";
import { db, catalogTag } from "@/lib/db";
import { retrieve } from "@/lib/iyzico";
import { requestOrigin } from "@/lib/origin";
import { complete } from "@/lib/sandbox-order";
async function result(number?: string) {
  const path = number
    ? "/odeme/basarili?siparis=" + encodeURIComponent(number)
    : "/odeme/basarisiz";
  return Response.redirect((await requestOrigin()) + path, 303);
}
export async function POST(request: Request) {
  if (!(await localCheckout())) return new Response(null, { status: 404 });
  if (Number(request.headers.get("content-length")) > 16384) return result();
  try {
    const token = (await request.formData()).get("token");
    if (typeof token !== "string" || !token || token.length > 512)
      return result();
    const attempt = await db.sandboxCheckout.findUnique({
      where: { tokenHash: hash(token) },
    });
    if (!attempt) return result();
    if (attempt.orderNumber) return result(attempt.orderNumber);
    if (attempt.expiresAt <= new Date()) return result();
    const paymentId = await retrieve(attempt.id, token, attempt.totalKurus);
    if (!paymentId) return result();
    let number: string;
    try {
      number = await complete(attempt, paymentId);
      orderNotice(number, 0);
    } catch {
      const saved = await db.sandboxCheckout.findUnique({
        where: { id: attempt.id },
      });
      if (!saved?.orderNumber) return result();
      number = saved.orderNumber;
    }
    revalidateTag(catalogTag, { expire: 0 });
    revalidatePath("/admin", "layout");
    revalidatePath("/hesabim");
    revalidatePath("/sepet");
    return result(number);
  } catch {
    return result();
  }
}

"use server";
import { requireCustomer } from "@/lib/customer";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function createCustomerMessage(_: string, f: FormData) {
  const user = await requireCustomer();
  const get = (key: string) => String(f.get(key) ?? "").trim();
  const subject = get("subject") || "Genel Bilgi",
    text = get("body");
  if (subject.length > 80 || !text || text.length > 3000)
    return "Lütfen konu ve mesaj alanlarını kontrol edin.";
  await db.message.create({
    data: {
      customerId: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      subject,
      body: text,
      read: false,
      customerRead: true,
    },
  });
  revalidatePath("/admin", "layout");
  revalidatePath("/hesabim");
  return "Mesajınız gönderildi.";
}

export async function replyCustomerMessage(messageId: string, body: string) {
  const user = await requireCustomer();
  const id = messageId.trim(),
    text = body.trim();
  if (!id || !text || text.length > 3000)
    return "Lütfen geçerli bir yanıt yazın.";
  const existing = await db.message.findFirst({
    where: { id, customerId: user.id },
    select: { id: true },
  });
  if (!existing) return "Mesaj bulunamadı.";
  await db.$transaction([
    db.messageReply.create({
      data: { messageId: id, sender: "customer", body: text },
    }),
    db.message.update({
      where: { id },
      data: { read: false, customerRead: true, updatedAt: new Date() },
    }),
  ]);
  revalidatePath("/admin", "layout");
  revalidatePath("/hesabim");
  return "";
}

export async function markCustomerMessageRead(messageId: string) {
  const user = await requireCustomer();
  const id = messageId.trim();
  if (!id) return;
  await db.message.updateMany({
    where: { id, customerId: user.id, customerRead: false },
    data: { customerRead: true },
  });
  revalidatePath("/hesabim");
}

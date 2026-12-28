"use server";
import { customer, requireCustomer } from "@/lib/customer";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function sendMessage(_: string, f: FormData) {
  const user = await customer();
  const get = (key: string) => String(f.get(key) ?? "").trim();
  const name = get("name") || user?.name || "",
    email = (get("email") || user?.email || "").toLowerCase(),
    phone = get("phone") || user?.phone || "",
    subject = get("subject") || "Genel Bilgi",
    text = get("body");
  if (
    !name ||
    name.length > 100 ||
    !/^\S+@\S+\.\S+$/.test(email) ||
    email.length > 254 ||
    phone.length > 30 ||
    subject.length > 80 ||
    !text ||
    text.length > 3000
  )
    return "Lütfen bilgilerinizi kontrol edin.";
  await db.message.create({
    data: {
      customerId: user?.id ?? null,
      name,
      email,
      phone: phone || null,
      subject,
      body: text,
      read: false,
      customerRead: true,
    },
  });
  revalidatePath("/admin", "layout");
  revalidatePath("/hesabim");
  return user
    ? "Mesajınız iletildi. Yanıtları Hesabım › Mesajlarım bölümünden takip edebilirsiniz."
    : "Mesajınız mağazanın gelen kutusuna iletildi.";
}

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

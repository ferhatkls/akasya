"use server";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

async function guard() {
  await requireAdmin();
  if ((await headers()).get("origin") !== "http://localhost:3188")
    throw Error("Yerel erişim gerekli");
}

export async function replyAdminMessage(id: string, body: string) {
  await guard();
  const messageId = id.trim(),
    text = body.trim();
  if (!messageId || !text || text.length > 3000)
    return "Lütfen geçerli bir yanıt yazın.";
  const existing = await db.message.findUnique({
    where: { id: messageId },
    select: { id: true },
  });
  if (!existing) return "Mesaj bulunamadı.";
  await db.$transaction([
    db.messageReply.create({
      data: { messageId, sender: "admin", body: text },
    }),
    db.message.update({
      where: { id: messageId },
      data: { read: true, customerRead: false, updatedAt: new Date() },
    }),
  ]);
  revalidatePath("/admin", "layout");
  revalidatePath("/hesabim");
  return "";
}

export async function setMessageRead(id: string, read: boolean) {
  await guard();
  if (!id.trim()) return "Geçersiz mesaj.";
  await db.message.updateMany({ where: { id }, data: { read } });
  revalidatePath("/admin", "layout");
  return "";
}

export async function deleteMessage(id: string) {
  await guard();
  if (!id.trim()) return "Geçersiz mesaj.";
  await db.message.deleteMany({ where: { id } });
  revalidatePath("/admin", "layout");
  revalidatePath("/hesabim");
  return "";
}

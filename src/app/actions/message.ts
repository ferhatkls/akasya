"use server";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
export async function sendMessage(_: string, f: FormData) {
  const get = (key: string) => String(f.get(key) ?? "").trim();
  const name = get("name"),
    email = get("email"),
    phone = get("phone"),
    subject = get("subject"),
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
      name,
      body: [subject, email, phone, text].filter(Boolean).join("\n"),
    },
  });
  revalidatePath("/admin", "layout");
  return "Mesajınız mağazanın gelen kutusuna iletildi.";
}

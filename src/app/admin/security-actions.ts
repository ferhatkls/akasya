"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { currentAdminSession, limitAdminAttempts } from "@/lib/admin";

export async function changePassword(_: string, form: FormData) {
  const session = await currentAdminSession();
  if (!session) redirect("/admin-giris");
  if ((await headers()).get("origin") !== "http://localhost:3188")
    return "Yerel erişim gerekli.";
  if (!limitAdminAttempts())
    return "Çok fazla deneme yapıldı. Beş dakika sonra tekrar deneyin.";
  const user = await db.adminAccount.findUniqueOrThrow({ where: { id: 1 } });
  const password = String(form.get("password") ?? "");
  if (
    !password ||
    Buffer.byteLength(password) > 72 ||
    !(await bcrypt.compare(password, user.passwordHash))
  )
    return "Mevcut şifre hatalı.";
  const next = String(form.get("next") ?? "");
  if (
    next.length < 12 ||
    Buffer.byteLength(next) > 72 ||
    password === next ||
    next !== form.get("repeat")
  )
    return "Yeni şifre farklı, en az 12 karakter ve en fazla 72 bayt olmalı. İki alan birbiriyle eşleşmeli.";
  const passwordHash = await bcrypt.hash(next, 12);
  const ok = await db.$transaction(
    async (tx) => {
      const result = await tx.adminAccount.updateMany({
        where: { id: 1, version: user.version },
        data: { passwordHash, version: { increment: 1 } },
      });
      if (!result.count) return false;
      await tx.adminSession.deleteMany({
        where: { tokenHash: { not: session } },
      });
      return true;
    },
    { timeout: 15000 },
  );
  if (!ok) return "Bu işlem artık geçerli değil. Sayfayı yenileyin.";
  revalidatePath("/admin/guvenlik");
  return "Şifre değiştirildi. Diğer oturumlar kapatıldı.";
}

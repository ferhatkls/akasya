"use server";
import { headers, cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { adminEmail } from "@/lib/admin";
import { hash, requireCustomer, sessionName } from "@/lib/customer";
import {
  accountNotice,
  canVerify,
  matchesInbox,
  origin,
  requestLink,
} from "@/lib/customer-mail";
import { authenticate } from "./customer";

const expired =
  "Bağlantı geçersiz, kullanılmış veya süresi dolmuş. Yeni bir bağlantı isteyin.";
const sent =
  "Bağlantı gönderildi. Gelen kutunuzu ve spam klasörünü kontrol edin.";
const generic =
  "Bu adresle kayıtlı aktif bir hesap varsa şifre yenileme bağlantısı gönderilecektir.";
const failures = new Map<string, number[]>();
export async function emailRequest(_: string, form: FormData) {
  if ((await headers()).get("origin") !== origin)
    return "E-posta işlemleri yalnızca yerel mağazada kullanılabilir.";
  const mode = form.get("mode");
  if (mode === "verify") {
    const user = await requireCustomer();
    if (user.id.startsWith("sandbox-"))
      return "Deneme hesabı test kutusundan onaylandı.";
    if (user.emailVerifiedAt) return "E-posta adresiniz zaten doğrulanmış.";
    return (await requestLink("verify", user.email, user.id)) || sent;
  }
  const email = String(form.get("email") ?? "")
    .trim()
    .toLowerCase();
  if (
    email === adminEmail ||
    email.length > 254 ||
    !/^\S+@\S+\.\S+$/.test(email)
  )
    return "Geçerli bir müşteri e-postası girin.";
  const existing = await db.customer.findUnique({
    where: { email },
    select: { id: true, active: true, demo: true },
  });
  if (mode === "reset") {
    if (
      existing?.active &&
      (!existing.demo || existing.id.startsWith("sandbox-")) &&
      canVerify(email, existing.id)
    )
      await requestLink("reset", email, existing.id);
    return generic;
  }
  if (mode === "register") {
    if (existing) return "Bu adresle kayıt yapılamıyor. Giriş yapmayı deneyin.";
    return (
      (await requestLink("register", email, null, String(form.get("next")))) ||
      sent
    );
  }
  if (mode === "change") {
    const user = await requireCustomer();
    if (
      existing ||
      (user.demo && !user.id.startsWith("sandbox-")) ||
      !canVerify(email, user.id)
    )
      return "Bu e-posta adresi kullanılamıyor.";
    const password = String(form.get("current") ?? "");
    const previous = (failures.get(user.id) ?? []).filter(
      (t) => t > Date.now() - 300000,
    );
    if (previous.length >= 5)
      return "Çok fazla deneme yapıldı. Beş dakika sonra tekrar deneyin.";
    failures.set(user.id, [...previous, Date.now()]);
    const row = await db.customer.findUnique({
      where: { id: user.id },
      select: { passwordHash: true },
    });
    if (
      !row?.passwordHash ||
      !password ||
      Buffer.byteLength(password) > 72 ||
      !(await bcrypt.compare(password, row.passwordHash))
    )
      return "Mevcut şifre hatalı.";
    failures.delete(user.id);
    return (await requestLink("change", email, user.id)) || sent;
  }
  return expired;
}
export async function finishEmail(_: string, form: FormData) {
  if ((await headers()).get("origin") !== origin) return expired;
  const mode = form.get("mode");
  if (mode === "register") return authenticate("", form);
  const digest = hash(String(form.get("token") ?? ""));
  const link = await db.customerEmailToken.findUnique({ where: { digest } });
  if (
    !link?.customerId ||
    link.purpose !== mode ||
    link.expiresAt <= new Date() ||
    !canVerify(link.target, link.customerId)
  )
    return expired;
  const customerId = link.customerId;
  const session = mode === "reset" ? null : await requireCustomer();
  if (session && session.id !== customerId)
    return "Bu bağlantı farklı bir müşteri hesabına ait.";
  const jar = await cookies();
  const tokenHash = hash(jar.get(sessionName)?.value ?? "");
  let passwordHash: string | undefined;
  if (mode === "reset") {
    const password = String(form.get("password") ?? "");
    if (password.length < 8 || Buffer.byteLength(password) > 72)
      return "Şifre en az 8 karakter ve en fazla 72 bayt olmalı.";
    if (password !== form.get("confirmPassword")) return "Şifreler eşleşmiyor.";
    passwordHash = await bcrypt.hash(password, 12);
  } else if (mode !== "change" && mode !== "verify") return expired;
  try {
    await db.$transaction(
      async (tx) => {
        await tx.customerEmailToken.delete({
          where: { digest, customerId, expiresAt: { gt: new Date() } },
        });
        await tx.customer.update({
          where: {
            id: customerId,
            active: true,
            ...(mode === "change" ? {} : { email: link.target }),
            ...(session
              ? {
                  sessions: {
                    some: { tokenHash, expiresAt: { gt: new Date() } },
                  },
                }
              : {}),
          },
          data: {
            emailVerifiedAt: matchesInbox(link.target) ? new Date() : null,
            ...(mode === "change" ? { email: link.target } : {}),
            ...(passwordHash ? { passwordHash } : {}),
          },
        });
        if (mode !== "verify") {
          await tx.customerEmailToken.deleteMany({ where: { customerId } });
          await tx.customerSession.deleteMany({
            where: {
              customerId,
              ...(mode === "change" ? { tokenHash: { not: tokenHash } } : {}),
            },
          });
        }
      },
      { timeout: 15000 },
    );
  } catch {
    return expired;
  }
  revalidatePath("/", "layout");
  if (mode === "reset") {
    accountNotice(link.target, "password");
    redirect("/giris?yenilendi=1");
  }
  if (mode === "change") accountNotice(link.target, "email");
  redirect("/hesabim?bolum=guvenlik");
}

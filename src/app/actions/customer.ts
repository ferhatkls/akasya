"use server";
import {
  accountNotice,
  canVerify,
  matchesInbox,
  origin,
} from "@/lib/customer-mail";
import { headers } from "next/headers";

import { adminEmail } from "@/lib/admin";
import { db } from "@/lib/db";
import {
  customerCart,
  hash,
  requireCustomer,
  sessionName,
} from "@/lib/customer";
import { cookies } from "next/headers";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { refresh, revalidatePath } from "next/cache";
const field = (f: FormData, key: string) => String(f.get(key) ?? "").trim();
const attempts = new Map<string, { until: number; count: number }>();
function checkLimit(keyName: string) {
  const now = Date.now();
  for (const [key, a] of attempts) if (a.until <= now) attempts.delete(key);
  const attempt = attempts.get(keyName) ?? { until: now + 300000, count: 0 };
  if (attempt.count >= 10)
    return "Çok fazla deneme yapıldı. Beş dakika sonra tekrar deneyin.";
  attempt.count++;
  attempts.set(keyName, attempt);
}
export async function authenticate(_: string, f: FormData) {
  const digest = hash(field(f, "token"));
  const register = field(f, "mode") === "register";
  const pending = register
    ? await db.customerEmailToken.findUnique({ where: { digest } })
    : null;
  if (register) {
    if (
      (await headers()).get("origin") !== origin ||
      !pending ||
      pending.purpose !== "register" ||
      pending.expiresAt <= new Date() ||
      !canVerify(pending.target, null)
    )
      return "Kayıt bağlantısı geçersiz veya süresi dolmuş.";
    if (f.get("password") !== f.get("confirmPassword"))
      return "Şifreler eşleşmiyor.";
  }
  const email = pending?.target ?? field(f, "email").toLowerCase(),
    password = String(f.get("password") ?? "");
  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 254 ||
    !password ||
    Buffer.byteLength(password) > 72
  )
    return "E-posta adresinizi ve şifrenizi kontrol edin.";
  const blocked = checkLimit(email);
  if (blocked) return blocked;
  if (email === adminEmail) return "Bu e-posta ile müşteri işlemi yapılamıyor.";
  const user = await db.customer.findUnique({
    where: { email },
    select: { id: true, passwordHash: true, demo: true, active: true },
  });
  if (register) {
    if (password.length < 8) return "Şifreniz en az 8 karakter olmalı.";
    if (user) return "Bu e-posta ile kayıt yapılamadı. Giriş yapmayı deneyin.";
  } else if (
    !user?.passwordHash ||
    (user.demo && process.env.NODE_ENV !== "development") ||
    !(await bcrypt.compare(password, user.passwordHash))
  ) {
    return "E-posta adresi veya şifre hatalı.";
  }
  if (user && !user.active)
    return "Hesabınız pasif. Lütfen işletmeyle iletişime geçin.";
  const passwordHash = register ? await bcrypt.hash(password, 12) : null;
  const jar = await cookies(),
    guest = jar.get("akasya_cart")?.value,
    old = jar.get(sessionName)?.value;
  const token = randomBytes(32).toString("hex"),
    life = f.has("remember") ? 2592000 : 86400;
  try {
    await db.$transaction(
      async (tx) => {
        if (register)
          await tx.customerEmailToken.delete({
            where: {
              digest,
              purpose: "register",
              target: email,
              expiresAt: { gt: new Date() },
            },
          });
        const customerId =
          user?.id ??
          (
            await tx.customer.create({
              data: {
                email,
                ...(matchesInbox(email)
                  ? { emailVerifiedAt: new Date() }
                  : {
                      demo: true,
                      id: "sandbox-" + randomBytes(16).toString("hex"),
                    }),
                name: email.split("@")[0].slice(0, 100),
                passwordHash,
              },
              select: { id: true },
            })
          ).id;
        if (user) {
          const rows = await tx.$queryRaw<
            { id: string }[]
          >`SELECT id FROM "Customer" WHERE id=${customerId} AND active AND "passwordHash"=${user.passwordHash} FOR UPDATE`;
          if (!rows.length) throw new Error("Oturum geçersiz");
        }
        const session = customerCart(customerId);
        if (old)
          await tx.customerSession.deleteMany({
            where: { tokenHash: hash(old) },
          });
        await tx.customerSession.deleteMany({
          where: { customerId, expiresAt: { lte: new Date() } },
        });
        await tx.customerSession.create({
          data: {
            tokenHash: hash(token),
            customerId,
            expiresAt: new Date(Date.now() + life * 1000),
          },
        });
        if (guest) {
          const source = hash(guest);
          await tx.$executeRaw`INSERT INTO "CartItem" ("session","productId","quantity","updatedAt")
SELECT ${session},c."productId",LEAST(c.quantity,p.stock),NOW() FROM "CartItem" c JOIN "Product" p ON p.id=c."productId"
WHERE c.session=${source} AND p.active AND p.stock>0
ON CONFLICT ("session","productId") DO UPDATE SET quantity=LEAST("CartItem".quantity+EXCLUDED.quantity,(SELECT stock FROM "Product" WHERE id=EXCLUDED."productId")),"updatedAt"=NOW()`;
          await tx.cartItem.deleteMany({ where: { session: source } });
        }
      },
      { timeout: 15000 },
    );
  } catch (error) {
    if ((error as { code?: string }).code === "P2002")
      return "Bu e-posta ile kayıt yapılamadı. Giriş yapmayı deneyin.";
    return "İşlem tamamlanamadı. Lütfen tekrar deneyin.";
  }
  if (register) accountNotice(email, "welcome");
  attempts.delete(email);
  jar.delete("akasya_cart");
  jar.set(sessionName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: f.has("remember") ? life : undefined,
  });
  revalidatePath("/", "layout");
  const target = field(f, "next");
  redirect(
    target === "iletisim"
      ? "/iletisim#mesaj"
      : target === "favoriler"
        ? "/hesabim?bolum=favoriler"
        : target === "odeme"
          ? "/odeme"
          : "/hesabim",
  );
}
export async function signOut() {
  const jar = await cookies(),
    token = jar.get(sessionName)?.value;
  if (token)
    await db.customerSession.deleteMany({ where: { tokenHash: hash(token) } });
  jar.delete(sessionName);
  jar.delete("akasya_cart");
  revalidatePath("/", "layout");
  redirect("/giris");
}
export async function editCustomer(_: string, f: FormData) {
  const user = await requireCustomer(),
    mode = field(f, "mode"),
    customerId = user.id,
    id = field(f, "id");
  if (mode === "profile") {
    const name = field(f, "name"),
      phone = field(f, "phone");
    if (
      name.length < 2 ||
      name.length > 100 ||
      (phone && !/^[+0-9() -]{10,22}$/.test(phone))
    )
      return "Adınızı ve telefonunuzu kontrol edin.";
    await db.customer.update({
      where: { id: customerId },
      data: { name, phone: phone || null },
    });
  } else if (mode === "address") {
    const data = {
      title: field(f, "title"),
      city: field(f, "city"),
      district: field(f, "district"),
      details: field(f, "details"),
    };
    if (Object.values(data).some((v) => !v || v.length > 400))
      return "Adres alanlarını kontrol edin.";
    if (id) await db.address.updateMany({ where: { customerId, id }, data });
    else await db.address.create({ data: { customerId, ...data } });
  } else if (mode === "delete")
    await db.address.deleteMany({ where: { customerId, id } });
  else return "İşlem geçersiz.";
  refresh();
  return mode === "delete" ? "Adres kaldırıldı." : "Kaydedildi.";
}
export async function toggleFavorite(f: FormData) {
  const { id: customerId } = await requireCustomer(),
    productId = field(f, "id");
  if (field(f, "remove") === "yes")
    await db.favorite.deleteMany({ where: { customerId, productId } });
  else if (
    await db.product.findFirst({ where: { id: productId, active: true } })
  )
    await db.favorite.upsert({
      where: { customerId_productId: { customerId, productId } },
      create: { customerId, productId },
      update: {},
    });
  refresh();
}

export async function secureAccount(_: string, f: FormData) {
  const { id: customerId, email } = await requireCustomer();
  const token = (await cookies()).get(sessionName)?.value;
  if (!token) redirect("/giris");
  const tokenHash = hash(token);
  const mode = field(f, "mode");
  const others = { customerId, tokenHash: { not: tokenHash } };
  if (mode === "logoutOthers") {
    await db.customerSession.deleteMany({ where: others });
    refresh();
    return "Diğer oturumlar kapatıldı.";
  }
  if (mode !== "password") return "İşlem geçersiz.";
  const current = String(f.get("current") ?? ""),
    next = String(f.get("newPassword") ?? "");
  if (!current || Buffer.byteLength(current) > 72)
    return "Mevcut şifrenizi kontrol edin.";
  if (next.length < 8 || Buffer.byteLength(next) > 72)
    return "Yeni şifre en az 8 karakter ve en fazla 72 bayt olmalı.";
  if (next !== f.get("confirmPassword")) return "Yeni şifreler eşleşmiyor.";
  if (current === next)
    return "Yeni şifreniz mevcut şifrenizden farklı olmalı.";
  const key = "password:" + customerId;
  const blocked = checkLimit(key);
  if (blocked) return blocked;
  const user = await db.customer.findUnique({
    where: { id: customerId },
    select: { passwordHash: true },
  });
  if (
    !user?.passwordHash ||
    !(await bcrypt.compare(current, user.passwordHash))
  )
    return "Mevcut şifre hatalı.";
  const passwordHash = await bcrypt.hash(next, 12);
  const changed = await db.$transaction(async (tx) => {
    const result = await tx.customer.updateMany({
      where: {
        id: customerId,
        active: true,
        passwordHash: user.passwordHash,
        sessions: { some: { tokenHash, expiresAt: { gt: new Date() } } },
      },
      data: { passwordHash },
    });
    if (!result.count) return false;
    await tx.customerEmailToken.deleteMany({ where: { customerId } });
    await tx.customerSession.deleteMany({ where: others });
    return true;
  });
  if (!changed) return "Oturum bilgileri değişti. Yeniden giriş yapın.";
  if (canVerify(email, customerId)) accountNotice(email, "password");
  attempts.delete(key);
  refresh();
  return "Şifreniz değiştirildi. Diğer oturumlar kapatıldı.";
}

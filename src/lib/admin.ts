import "server-only";
import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { randomBytes } from "node:crypto";
import { db } from "./db";
import { hash } from "./customer";
import bcrypt from "bcryptjs";

export const adminEmail = "admin@mail.com";
const cookieName = "akasya_admin";
const lifetime = 8 * 60 * 60;
let attempts: number[] = [];

async function localAccess() {
  if (
    process.env.NODE_ENV !== "development" ||
    (await headers()).get("host") !== "localhost:3188"
  )
    notFound();
}

export async function isAdmin() {
  await localAccess();
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return false;
  const session = await db.adminSession.findUnique({
    where: { tokenHash: hash(token) },
    select: { expiresAt: true },
  });
  return Boolean(session && session.expiresAt > new Date());
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin-giris");
}

export async function endAdminSession() {
  await localAccess();
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token)
    await db.adminSession.deleteMany({ where: { tokenHash: hash(token) } });
  jar.delete(cookieName);
}

export async function startAdminSession(email: string, password: string) {
  await localAccess();
  const now = Date.now();
  const digest = process.env.ADMIN_PASSWORD_HASH;
  if (!digest) return "Yerel yönetici parolası ayarlanmamış.";
  attempts = attempts.filter((t) => t > now - 300000);
  if (attempts.length >= 10)
    return "Çok fazla deneme yapıldı. Beş dakika sonra tekrar deneyin.";
  attempts.push(now);
  if (
    email !== adminEmail ||
    !password ||
    Buffer.byteLength(password) > 72 ||
    !(await bcrypt.compare(password, digest))
  )
    return "E-posta adresi veya şifre hatalı.";
  attempts = [];
  const jar = await cookies();
  const previous = jar.get(cookieName)?.value;
  const token = randomBytes(32).toString("hex");
  await db.$transaction([
    db.adminSession.deleteMany({
      where: {
        OR: [
          { expiresAt: { lte: new Date() } },
          ...(previous ? [{ tokenHash: hash(previous) }] : []),
        ],
      },
    }),
    db.adminSession.create({
      data: {
        tokenHash: hash(token),
        expiresAt: new Date(now + lifetime * 1000),
      },
    }),
  ]);
  jar.set(cookieName, token, {
    httpOnly: true,
    sameSite: "strict",
    maxAge: lifetime,
    path: "/",
  });
  redirect("/admin");
}

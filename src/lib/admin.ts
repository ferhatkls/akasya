import { cache } from "react";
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

export const currentAdminSession = cache(async () => {
  await localAccess();
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;
  const session = await db.adminSession.findUnique({
    where: { tokenHash: hash(token) },
    select: { expiresAt: true, tokenHash: true },
  });
  return session && session.expiresAt > new Date() ? session.tokenHash : null;
});

export async function isAdmin() {
  return Boolean(await currentAdminSession());
}

export async function adminSessions() {
  const current = await currentAdminSession();
  if (!current) redirect("/admin-giris");
  const rows = await db.adminSession.findMany({
    where: { expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
  });
  return rows.map(({ tokenHash, createdAt, expiresAt }) => ({
    id: hash("admin-session:" + tokenHash),
    current: current === tokenHash,
    createdAt,
    expiresAt,
  }));
}

export async function revokeOtherSession(id: string) {
  const current = await currentAdminSession();
  if (!current) redirect("/admin-giris");
  const rows = await db.adminSession.findMany({
    where: { tokenHash: { not: current }, expiresAt: { gt: new Date() } },
    select: { tokenHash: true },
  });
  const target = rows.find((r) => hash("admin-session:" + r.tokenHash) === id);
  if (target)
    await db.adminSession.deleteMany({
      where: { tokenHash: target.tokenHash },
    });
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

export function limitAdminAttempts() {
  const now = Date.now();
  attempts = attempts.filter((t) => t > now - 300000);
  if (attempts.length >= 10) return false;
  attempts.push(now);
  return true;
}

export async function startAdminSession(email: string, password: string) {
  await localAccess();
  if ((await headers()).get("origin") !== "http://localhost:3188")
    return "Yerel erişim gerekli.";
  if (!limitAdminAttempts())
    return "Çok fazla deneme yapıldı. Beş dakika sonra tekrar deneyin.";
  const user = await db.adminAccount.findUniqueOrThrow({ where: { id: 1 } });
  if (
    email !== user.email ||
    !password ||
    Buffer.byteLength(password) > 72 ||
    !(await bcrypt.compare(password, user.passwordHash))
  )
    return "E-posta adresi veya şifre hatalı.";
  const jar = await cookies(),
    previous = jar.get(cookieName)?.value,
    token = randomBytes(32).toString("hex");
  const ok = await db.$transaction(
    async (tx) => {
      const updated = await tx.adminAccount.updateMany({
        where: { id: 1, version: user.version },
        data: { version: { increment: 0 } },
      });
      if (!updated.count) return false;
      await tx.adminSession.deleteMany({
        where: {
          OR: [
            { expiresAt: { lte: new Date() } },
            ...(previous ? [{ tokenHash: hash(previous) }] : []),
          ],
        },
      });
      await tx.adminSession.create({
        data: {
          tokenHash: hash(token),
          expiresAt: new Date(Date.now() + lifetime * 1000),
        },
      });
      return true;
    },
    { timeout: 15000 },
  );
  if (!ok) return "Giriş bilgileri değişti. Tekrar deneyin.";
  attempts = [];
  jar.set(cookieName, token, {
    httpOnly: true,
    sameSite: "strict",
    maxAge: lifetime,
    path: "/",
  });
  redirect("/admin");
}

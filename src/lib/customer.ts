import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash } from "node:crypto";
import { db } from "./db";
export const hash = (s: string) => createHash("sha256").update(s).digest("hex");
export const sessionName = "akasya_session";
export const customerCart = (id: string) => "customer:" + id;
export const customer = cache(async () => {
  const token = (await cookies()).get(sessionName)?.value;
  if (!token) return null;
  const session = await db.customerSession.findUnique({
    where: { tokenHash: hash(token) },
    select: {
      expiresAt: true,
      customer: {
        select: {
          id: true,
          name: true,
          email: true,
          emailVerifiedAt: true,
          phone: true,
          createdAt: true,
          demo: true,
          active: true,
        },
      },
    },
  });
  if (
    !session ||
    !session.customer.active ||
    session.expiresAt <= new Date() ||
    (session.customer.demo && process.env.NODE_ENV !== "development")
  )
    return null;
  return session.customer;
});
export async function requireCustomer() {
  const user = await customer();
  if (!user) redirect("/giris");
  return user;
}
export const favoriteIds = cache(async () => {
  const user = await customer();
  return new Set(
    user
      ? (
          await db.favorite.findMany({
            where: { customerId: user.id },
            select: { productId: true },
          })
        ).map((x) => x.productId)
      : [],
  );
});

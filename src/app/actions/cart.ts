"use server";
import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import { db } from "@/lib/db";
import { hash, customer, customerCart } from "@/lib/customer";
import { revalidatePath } from "next/cache";
export async function changeCart(data: FormData) {
  const productId = String(data.get("id")),
    change = String(data.get("change"));
  if (!["add", "remove", "minus"].includes(change)) return;
  const jar = await cookies(),
    old = jar.get("akasya_cart")?.value;
  const user = await customer();
  if (!user && !old && change !== "add") return;
  const token = old || randomUUID(),
    session = user ? customerCart(user.id) : hash(token);
  if (change === "add") {
    await db.$executeRaw`INSERT INTO "CartItem" ("session","productId","quantity","updatedAt")
SELECT ${session},id,1,NOW() FROM "Product" WHERE id=${productId} AND active AND stock>0
ON CONFLICT ("session","productId") DO UPDATE SET quantity="CartItem".quantity+1,"updatedAt"=NOW()
WHERE "CartItem".quantity < (SELECT stock FROM "Product" WHERE id=${productId})`;
    if (!user && !old)
      jar.set("akasya_cart", token, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
        maxAge: 2592000,
      });
  } else if (change === "remove")
    await db.cartItem.deleteMany({ where: { session, productId } });
  else
    await db.cartItem.updateMany({
      where: { session, productId, quantity: { gt: 1 } },
      data: { quantity: { decrement: 1 } },
    });
  revalidatePath("/", "layout");
}

"use server";
import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { hash, requireCustomer } from "@/lib/customer";
import { localCheckout } from "@/lib/checkout";
import { db } from "@/lib/db";
import { initialize, sandboxReady } from "@/lib/iyzico";
import { prepare, CheckoutError } from "@/lib/sandbox-order";
export async function startPayment(form: FormData) {
  if (
    !(await localCheckout()) ||
    (await headers()).get("origin") !== "http://localhost:3188" ||
    !sandboxReady()
  )
    return "iyzico Sandbox bağlantısı hazır değil.";
  const user = await requireCustomer();
  let url: string;
  try {
    const id = randomUUID();
    const { draft, items, totalKurus } = await prepare(user.id, form);
    const result = await initialize(id, totalKurus, items);
    await db.sandboxCheckout.deleteMany({
      where: { expiresAt: { lt: new Date() }, orderNumber: null },
    });
    await db.sandboxCheckout.create({
      data: {
        id,
        tokenHash: hash(result.token),
        customerId: user.id,
        draft,
        totalKurus,
        expiresAt: result.expiresAt,
      },
    });
    url = result.url;
  } catch (error) {
    if (error instanceof CheckoutError) return error.message;
    redirect("/odeme/basarisiz");
  }
  redirect(url);
}

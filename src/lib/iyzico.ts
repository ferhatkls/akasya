import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { requestOrigin } from "./origin";
const base = "https://sandbox-api.iyzipay.com";
export function sandboxReady() {
  return (
    process.env.IYZICO_BASE_URL?.replace(/\/$/, "") === base &&
    !!process.env.IYZICO_API_KEY?.trim() &&
    !!process.env.IYZICO_SECRET_KEY?.trim()
  );
}
function sign(value: string) {
  return createHmac("sha256", process.env.IYZICO_SECRET_KEY!.trim())
    .update(value)
    .digest("hex");
}
function verified(signature: unknown, fields: (string | number)[]) {
  if (typeof signature !== "string" || !/^[0-9a-f]{64}$/.test(signature))
    return false;
  return timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(sign(fields.join(":"))),
  );
}
async function request(path: string, payload: object) {
  if (!sandboxReady()) throw Error("Sandbox configuration");
  const rnd = Date.now() + randomBytes(12).toString("hex"),
    body = JSON.stringify({ locale: "tr", ...payload });
  const authorization =
    "IYZWSv2 " +
    Buffer.from(
      "apiKey:" +
        process.env.IYZICO_API_KEY!.trim() +
        "&randomKey:" +
        rnd +
        "&signature:" +
        sign(rnd + path + body),
    ).toString("base64");
  const response = await fetch(base + path, {
    method: "POST",
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(15000),
    headers: {
      "Content-Type": "application/json",
      "x-iyzi-rnd": rnd,
      authorization,
    },
    body,
  });
  if (!response.ok) throw Error("Sandbox response");
  return response.json();
}
const money = (amount: number) => (amount / 100).toFixed(2);
export async function initialize(
  id: string,
  total: number,
  items: { id: string; name: string; amount: number }[],
) {
  // Only synthetic buyer information goes to the sandbox.
  const address = {
    contactName: "Test Kullanici",
    city: "Istanbul",
    country: "Turkey",
    address: "Sandbox test adresi",
  };
  const result = await request(
    "/payment/iyzipos/checkoutform/initialize/auth/ecom",
    {
      conversationId: id,
      basketId: id,
      price: money(total),
      paidPrice: money(total),
      currency: "TRY",
      paymentGroup: "PRODUCT",
      enabledInstallments: [1],
      callbackUrl: (await requestOrigin()) + "/api/iyzico/callback",
      buyer: {
        id,
        name: "Test",
        surname: "Kullanici",
        identityNumber: "11111111111",
        email: "test@example.com",
        registrationAddress: address.address,
        city: address.city,
        country: address.country,
        ip: "127.0.0.1",
      },
      shippingAddress: address,
      billingAddress: address,
      basketItems: items.map(({ id, name, amount }) => ({
        id,
        name,
        category1: id === "shipping" ? "Kargo" : "Unlu mamuller",
        itemType: id === "shipping" ? "VIRTUAL" : "PHYSICAL",
        price: money(amount),
      })),
    },
  );
  if (
    result.status !== "success" ||
    !result.token ||
    result.conversationId !== id ||
    !verified(result.signature, [id, result.token])
  )
    throw Error("Sandbox initialization");
  const url = new URL(result.paymentPageUrl);
  if (url.origin !== "https://sandbox-cpp.iyzipay.com")
    throw Error("Sandbox URL");
  return {
    url: url.href,
    token: String(result.token),
    expiresAt: new Date(
      Date.now() +
        Math.min(Number(result.tokenExpireTime) || 1800, 1800) * 1000,
    ),
  };
}
export async function retrieve(
  id: string,
  token: string,
  total: number,
): Promise<string | null> {
  const r = await request("/payment/iyzipos/checkoutform/auth/ecom/detail", {
    conversationId: id,
    token,
  });
  if (
    r.status !== "success" ||
    r.paymentStatus !== "SUCCESS" ||
    r.fraudStatus !== 1 ||
    !r.paymentId ||
    r.token !== token ||
    r.currency !== "TRY" ||
    r.basketId !== id ||
    r.conversationId !== id ||
    Number(r.price) !== total / 100 ||
    Number(r.paidPrice) !== total / 100 ||
    !verified(r.signature, [
      r.paymentStatus,
      r.paymentId,
      r.currency,
      id,
      id,
      Number(r.paidPrice),
      Number(r.price),
      token,
    ])
  )
    return null;
  return String(r.paymentId);
}

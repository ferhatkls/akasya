import type { ShippingSettings } from "@prisma/client";
import { price } from "./db";
import "server-only";
import { headers } from "next/headers";
import { hash } from "./customer";

export function quoteShipping(subtotal: number, rules: ShippingSettings) {
  const feeKurus =
    rules.freeFromKurus !== null && subtotal >= rules.freeFromKurus
      ? 0
      : rules.feeKurus;
  const missing = Math.max(0, rules.minimumKurus - subtotal);
  const freeGap =
    rules.freeFromKurus === null || !feeKurus
      ? 0
      : rules.freeFromKurus - subtotal;
  return {
    feeKurus,
    fee: feeKurus ? price(feeKurus) : "Ücretsiz",
    grandTotal: price(subtotal + feeKurus),
    minimumWarning: missing
      ? "Minimum sipariş tutarı " +
        price(rules.minimumKurus) +
        ". Sepetinize " +
        price(missing) +
        " daha ekleyin."
      : "",
    freeHint:
      freeGap > 0
        ? "Ücretsiz kargo için " + price(freeGap) + " daha ekleyin."
        : "",
  };
}
export async function localCheckout() {
  return (
    process.env.NODE_ENV === "development" &&
    (await headers()).get("host") === "localhost:3188"
  );
}

export function cartVersion(
  rows: {
    productId: string;
    quantity: number;
    updatedAt: Date;
    product: { priceKurus: number; name: string };
  }[],
) {
  return hash(
    JSON.stringify(
      rows.map((r) => [
        r.productId,
        r.quantity,
        r.updatedAt,
        r.product.priceKurus,
        r.product.name,
      ]),
    ),
  );
}

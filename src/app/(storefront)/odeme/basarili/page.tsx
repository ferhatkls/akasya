import { notFound } from "next/navigation";
import { requireCustomer } from "@/lib/customer";
import { db, price } from "@/lib/db";
import PaymentResult from "../PaymentResult";
export const metadata = {
  title: "Ödeme başarılı",
  robots: { index: false, follow: false },
};
export default async function Success({
  searchParams,
}: {
  searchParams: Promise<{ siparis?: string }>;
}) {
  const { id: customerId } = await requireCustomer();
  const { siparis } = await searchParams;
  if (typeof siparis !== "string" || !siparis) notFound();
  const payment = await db.sandboxCheckout.findFirst({
    where: { customerId, orderNumber: siparis, paymentId: { not: null } },
    select: { totalKurus: true },
  });
  if (!payment) notFound();
  const order = await db.order.findFirst({
    where: { number: siparis, customerId, isTest: true },
    select: { number: true, delivery: true },
  });
  if (!order) notFound();
  return (
    <PaymentResult receipt={{ ...order, total: price(payment.totalKurus) }} />
  );
}

import { customer } from "@/lib/customer";
import { db } from "@/lib/db";
import { cart } from "@/lib/cart";
import { redirect } from "next/navigation";
import Checkout from "./Checkout";
export default async function Page() {
  const user = await customer();
  if (!user) redirect("/giris?next=odeme");
  const data = await cart();
  if (!data.lines.length || data.lines.some((p) => p.quantity > p.stock))
    redirect("/sepet");
  const addresses = await db.address.findMany({
    where: { customerId: user.id },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      details: true,
      city: true,
      district: true,
    },
  });
  return (
    <Checkout
      addresses={addresses}
      name={user.name}
      phone={user.phone}
      lines={data.lines}
      total={data.total}
    />
  );
}

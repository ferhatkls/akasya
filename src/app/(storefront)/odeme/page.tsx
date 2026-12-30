import { sandboxReady } from "@/lib/iyzico";
import { localCheckout } from "@/lib/checkout";
import { customer } from "@/lib/customer";
import { db } from "@/lib/db";
import { cart } from "@/lib/cart";
import { redirect } from "next/navigation";
import Checkout from "./Checkout";
export default async function Page() {
  const user = await customer();
  if (!user) redirect("/giris?next=odeme");
  const data = await cart();
  if (
    !data.shipping ||
    data.shipping.minimumWarning ||
    !data.lines.length ||
    data.lines.some((p) => p.exceedsStock)
  )
    redirect("/sepet");
  const addresses = await db.address.findMany({
    where: { customerId: user.id },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      updatedAt: true,
      title: true,
      details: true,
      city: true,
      district: true,
    },
  });
  const local = await localCheckout();
  return (
    <Checkout
      addresses={addresses.map((a) => ({
        ...a,
        updatedAt: a.updatedAt.toISOString(),
      }))}
      version={data.version}
      shipping={data.shipping}
      local={local && sandboxReady()}
      name={user.name}
      phone={user.phone}
      lines={data.lines}
      total={data.total}
    />
  );
}

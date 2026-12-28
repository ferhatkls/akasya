import CartQuantity from "./CartQuantity";
import { cart } from "@/lib/cart";
import { changeCart } from "@/app/actions/cart";
export default async function Add({
  id,
  name,
  stock,
  label = "Ekle",
}: {
  id: string;
  name: string;
  stock: number;
  label?: string;
}) {
  const line = (await cart()).lines.find((p) => p.id === id);
  return (
    <form action={changeCart}>
      <input type="hidden" name="id" value={id} />
      <CartQuantity
        name={name}
        canAdd={line ? line.canAdd : stock > 0}
        quantity={line?.quantity ?? 0}
        label={label}
      />
    </form>
  );
}

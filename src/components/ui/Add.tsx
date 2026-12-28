import { cart } from "@/lib/cart";
import { changeCart } from "@/app/actions/cart";
export default async function Add({
  id,
  stock,
  label = "Ekle",
}: {
  id: string;
  stock: number;
  label?: string;
}) {
  const quantity = (await cart()).lines.find((p) => p.id === id)?.quantity ?? 0;
  return (
    <form action={changeCart}>
      <input type="hidden" name="id" value={id} />
      <button
        className="rounded-full bg-dark-chocolate text-cream px-5 py-2 disabled:opacity-50"
        disabled={quantity >= stock}
        name="change"
        value="add"
      >
        {!stock ? "Tükendi" : quantity >= stock ? "Stok sınırı" : label}
        {quantity > 0 && <span aria-live="polite"> · {quantity}</span>}
      </button>
    </form>
  );
}

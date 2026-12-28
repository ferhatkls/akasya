"use client";

import { useFormStatus } from "react-dom";

type Props = {
  name: string;
  canAdd: boolean;
  quantity: number;
  label?: string;
  busy?: boolean;
  className?: string;
};

export default function CartQuantity({
  name,
  canAdd,
  quantity,
  label = "Ekle",
  busy = false,
  className = "productQuantity",
}: Props) {
  const { pending } = useFormStatus();
  const disabled = pending || busy;
  if (!quantity) {
    return (
      <button
        className="addProduct rounded-full bg-dark-chocolate text-cream px-5 py-2 disabled:opacity-50"
        disabled={disabled || !canAdd}
        name="change"
        value="add"
      >
        {canAdd ? label : "Tükendi"}
      </button>
    );
  }
  return (
    <div
      className={className}
      role="group"
      aria-label={name + " adedi"}
      aria-busy={disabled}
    >
      <button
        type="submit"
        name="change"
        value={quantity === 1 ? "remove" : "minus"}
        aria-label={
          quantity === 1 ? name + " ürününü sepetten çıkar" : "Azalt " + name
        }
        disabled={disabled}
      >
        −
      </button>
      <span aria-live="polite" className="tabular-nums">
        {quantity}
      </span>
      <button
        type="submit"
        name="change"
        value="add"
        aria-label={"Artır " + name}
        title={!canAdd ? "Stok sınırına ulaştınız" : undefined}
        disabled={disabled || !canAdd}
      >
        +
      </button>
    </div>
  );
}

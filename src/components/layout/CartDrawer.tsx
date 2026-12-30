"use client";
import { useRef, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import type { cart } from "@/lib/cart";
import CartQuantity from "../ui/CartQuantity";
import { changeCart } from "@/app/actions/cart";
import "./cart-drawer.css";

export default function CartDrawer({
  basket,
}: {
  basket: Awaited<ReturnType<typeof cart>>;
}) {
  const { count, lines, total } = basket;
  const panel = useRef<HTMLDialogElement>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState(false);
  function close() {
    panel.current?.close();
  }
  function update(data: FormData) {
    setError(false);
    startTransition(async () => {
      try {
        await changeCart(data);
      } catch {
        setError(true);
      }
    });
  }
  return (
    <>
      <button
        aria-haspopup="dialog"
        aria-label={"Sepetim, " + count + " ürün"}
        className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-primary text-light-on-primary transition-opacity duration-state-change hover:opacity-90"
        onClick={() => panel.current?.showModal()}
      >
        <span
          aria-hidden="true"
          className="material-symbols-outlined text-[20px]"
        >
          shopping_bag
        </span>
        <span
          aria-hidden="true"
          className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-accent text-on-accent font-label text-label-sm tabular-nums"
        >
          <span id="header-cart-count">{count}</span>
        </span>
      </button>
      <dialog
        ref={panel}
        className="cartDrawer"
        aria-labelledby="drawerTitle"
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <div className="drawerBody">
          <div className="drawerHead">
            <h2 id="drawerTitle" className="font-headline">
              Sepetim
            </h2>
            <span aria-live="polite">{count} ürün</span>
            <button aria-label="Sepeti kapat" onClick={close}>
              <span aria-hidden className="material-symbols-outlined">
                close
              </span>
            </button>
          </div>
          <div className="drawerItems" aria-busy={pending}>
            {!lines.length && (
              <div className="drawerEmpty">
                <span className="material-symbols-outlined" aria-hidden>
                  shopping_bag
                </span>
                <h3 className="font-headline">Sepetiniz henüz boş</h3>
                <Link href="/urunler" onClick={close}>
                  Ürünleri keşfet →
                </Link>
              </div>
            )}
            {lines.map((p) => (
              <form key={p.id} action={update} className="drawerItem">
                <input type="hidden" name="id" value={p.id} />
                <Link
                  href={"/urun?slug=" + p.slug}
                  onClick={close}
                  className="drawerProduct"
                >
                  <Image width={88} height={88} src={p.image} alt="" />
                  <span className="font-headline">{p.name}</span>
                </Link>
                <button
                  className="drawerRemove"
                  aria-label={"Kaldır " + p.name}
                  name="change"
                  value="remove"
                  disabled={pending}
                >
                  <span className="material-symbols-outlined" aria-hidden>
                    delete
                  </span>
                </button>
                <small>{p.price} / adet</small>
                <div className="drawerRow">
                  <CartQuantity
                    name={p.name}
                    canAdd={p.canAdd}
                    quantity={p.quantity}
                    busy={pending}
                    className="drawerQuantity"
                  />
                  <strong>{p.amount}</strong>
                </div>
                {!p.canAdd && (
                  <small className="text-red-800">
                    {p.exceedsStock
                      ? "Stok yetersiz. Adedi azaltın veya ürünü kaldırın."
                      : "Stok sınırına ulaştınız."}
                  </small>
                )}
              </form>
            ))}
          </div>
          {lines.length > 0 && (
            <div className="drawerBottom">
              {error && (
                <p role="alert">Sepet güncellenemedi. Lütfen tekrar deneyin.</p>
              )}
              <div className="drawerRow" aria-live="polite">
                <span>{pending ? "Güncelleniyor…" : "Ara toplam"}</span>
                <strong>{total}</strong>
              </div>
              {basket.shipping && (
                <>
                  <div className="drawerRow text-sm">
                    <span>DHL Kargo</span>
                    <span>{basket.shipping.fee}</span>
                  </div>
                  <div className="drawerRow">
                    <span>Toplam</span>
                    <strong>{basket.shipping.grandTotal}</strong>
                  </div>
                  <small>
                    {basket.shipping.minimumWarning || basket.shipping.freeHint}
                  </small>
                </>
              )}
              <Link
                href="/sepet"
                prefetch={false}
                onClick={close}
                className="drawerGo"
              >
                Sepete git{" "}
                <span aria-hidden className="material-symbols-outlined">
                  arrow_forward
                </span>
              </Link>
              <button onClick={close}>Alışverişe devam et</button>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}

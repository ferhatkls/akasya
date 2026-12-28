import { cart } from "@/lib/cart";
import { customer } from "@/lib/customer";
import { changeCart } from "@/app/actions/cart";
import Link from "next/link";
export default async function Basket() {
  const [{ lines, total, count }, user] = await Promise.all([
    cart(),
    customer(),
  ]);
  const valid = lines.every((x) => x.quantity <= x.stock);
  return (
    <main className="customer wrap">
      <h1>Sepetim</h1>
      {!lines.length ? (
        <div className="box text-center">
          <span className="material-symbols-outlined text-5xl my-4">
            shopping_bag
          </span>
          <h2>Sepetiniz boş</h2>
          <Link className="cta" href="/urunler">
            Ürünleri keşfet
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-[1fr_340px] gap-6 items-start">
          <section className="box">
            <h3>Ürünler · {count} adet</h3>
            {lines.map((p) => (
              <form key={p.id} action={changeCart} className="item">
                <input type="hidden" name="id" value={p.id} />
                <img src={p.image} alt="" />
                <div>
                  <Link className="font-headline font-bold" href={"/urun?slug=" + p.slug}>
                    {p.name}
                  </Link>
                  <small>
                    {p.price} / adet · Stok {p.stock}
                  </small>
                  {p.quantity > p.stock && (
                    <p className="text-red-800">
                      Stok yetersiz. Adedi azaltın veya ürünü kaldırın.
                    </p>
                  )}
                </div>
                <div className="flex gap-3 items-center flex-wrap">
                  <div className="flex gap-1 bg-cream border rounded-full items-center">
                    <button
                      name="change"
                      value="minus"
                      disabled={p.quantity <= 1}
                      aria-label={"Azalt " + p.name}
                    >
                      −
                    </button>
                    {p.quantity}
                    <button
                      name="change"
                      value="add"
                      disabled={p.quantity >= p.stock}
                      aria-label={"Artır " + p.name}
                    >
                      +
                    </button>
                  </div>
                  <b>{p.amount}</b>
                  <button
                    name="change"
                    value="remove"
                    aria-label={"Kaldır " + p.name}
                    className="material-symbols-outlined"
                  >
                    delete
                  </button>
                </div>
              </form>
            ))}
            <Link className="inline-block underline mt-6" href="/urunler">
              ← Alışverişe devam et
            </Link>
          </section>
          <aside className="space-y-5">
            <h3>Sipariş özeti</h3>
            <p className="flex justify-between">
              Ürün toplamı <b>{total}</b>
            </p>
            <small>Teslimat seçimini sonraki adımda yapabilirsiniz.</small>
            {valid ? (
              <Link
                className="cta w-full"
                href={user ? "/odeme" : "/giris?next=odeme"}
              >
                {user ? "Teslimata geç" : "Giriş yap ve devam et"}
              </Link>
            ) : (
              <p>Devam etmek için stok miktarlarını kontrol edin.</p>
            )}
            {!user && (
              <small>
                Giriş yaptığınızda sepetiniz hesabınızdaki ürünlerle
                birleştirilir.
              </small>
            )}
          </aside>
        </div>
      )}
    </main>
  );
}

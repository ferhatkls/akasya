"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import type { cart } from "@/lib/cart";
import { startPayment } from "@/app/actions/order";
type Basket = Awaited<ReturnType<typeof cart>>;
type Props = Pick<Basket, "lines" | "total" | "version"> & {
  shipping: NonNullable<Basket["shipping"]>;
  local: boolean;
  name: string;
  phone: string | null;
  addresses: {
    id: string;
    title: string;
    details: string;
    district: string;
    city: string;
    updatedAt: string;
  }[];
};
export default function Checkout({
  name,
  phone,
  addresses,
  lines,
  total,
  shipping,
  local,
  version,
}: Props) {
  const [id, pick] = useState(addresses[0]?.id ?? "new");
  const selected = addresses.find((a) => a.id === id);
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  return (
    <main className="customer wrap">
      <h1>Teslimat ve ödeme</h1>
      <form
        className="grid lg:grid-cols-[1fr_350px] gap-6 items-start"
        onSubmit={(e) => {
          e.preventDefault();
          if (!local || busy) return;
          const form = new FormData(e.currentTarget);
          setError("");
          start(async () => setError(await startPayment(form)));
        }}
      >
        <input type="hidden" name="version" value={version} />
        <input type="hidden" name="fee" value={shipping.feeKurus} />
        <input
          type="hidden"
          name="addressVersion"
          value={selected?.updatedAt ?? ""}
        />
        <div>
          <section className="box space-y-4">
            <h3>Alıcı bilgileri</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <label>
                Ad soyad
                <input
                  required
                  name="recipientName"
                  autoComplete="name"
                  minLength={2}
                  maxLength={100}
                  defaultValue={name}
                />
              </label>
              <label>
                Telefon
                <input
                  required
                  name="recipientPhone"
                  autoComplete="tel"
                  type="tel"
                  minLength={10}
                  maxLength={22}
                  defaultValue={phone ?? ""}
                />
              </label>
            </div>
          </section>
          <section className="box space-y-4">
            <h3>Teslimat adresi</h3>
            <label>
              Adres seçin
              <select
                name="addressId"
                className="w-full border rounded-xl p-3"
                value={id}
                onChange={(e) => pick(e.target.value)}
              >
                {addresses.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title} · {a.district} / {a.city}
                  </option>
                ))}
                <option value="new">Yeni adres ekle</option>
              </select>
            </label>
            {selected ? (
              <div className="space-y-1">
                <p>
                  {selected.details} · {selected.district} / {selected.city}
                </p>
                <Link
                  href="/hesabim?bolum=adresler"
                  className="inline-block underline text-sm"
                >
                  Adreslerimi yönet
                </Link>
              </div>
            ) : (
              <>
                <label>
                  Adres başlığı
                  <input
                    required
                    name="title"
                    placeholder="Ev, iş…"
                    maxLength={100}
                  />
                </label>
                <div className="grid sm:grid-cols-2 gap-4">
                  <label>
                    İl
                    <input required name="city" maxLength={100} />
                  </label>
                  <label>
                    İlçe
                    <input required name="district" maxLength={100} />
                  </label>
                </div>
                <label>
                  Açık adres
                  <textarea required name="details" maxLength={400} rows={3} />
                </label>
                <small>
                  Siparişle birlikte bu adres hesabınıza kaydedilecek.
                </small>
              </>
            )}
            <label>
              Sipariş notu (isteğe bağlı)
              <textarea name="note" maxLength={500} rows={2} />
            </label>
          </section>
          <section className="box space-y-2">
            <h3>Ödeme</h3>
            <p>
              {local
                ? "iyzico Sandbox · Kart bilgilerini iyzico sayfasında gir. Yalnızca test kartı kullan."
                : "Ödeme şu anda kullanılamıyor."}
            </p>
          </section>
        </div>
        <aside className="box space-y-4">
          <h3>Sipariş özeti</h3>
          {lines.map((l) => (
            <div className="flex justify-between gap-3" key={l.id}>
              <span>
                {l.quantity} × {l.name}
              </span>
              <span>{l.amount}</span>
            </div>
          ))}
          <div className="flex justify-between border-t pt-4">
            Ürünler<span>{total}</span>
          </div>
          <div className="flex justify-between">
            DHL Kargo<span>{shipping.fee}</span>
          </div>
          <strong className="flex justify-between">
            Toplam<span>{shipping.grandTotal}</span>
          </strong>
          {local && (
            <>
              <label className="flex items-start gap-2.5 text-sm font-normal cursor-pointer">
                <input
                  type="checkbox"
                  name="terms"
                  required
                  className="mt-1 shrink-0"
                />
                <span>
                  <Link
                    href="/yasal/mesafeli-satis"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline"
                  >
                    Mesafeli Satış Sözleşmesi
                  </Link>
                  ,{" "}
                  <Link
                    href="/yasal/iptal-iade"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline"
                  >
                    İptal ve İade Koşulları
                  </Link>{" "}
                  ile{" "}
                  <Link
                    href="/yasal/kvkk"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline"
                  >
                    KVKK Aydınlatma Metni
                  </Link>
                  ’ni okudum ve onaylıyorum.
                </span>
              </label>
              <p className="text-sm">
                Başarılı test ödemesi stoktan düşer. Gerçek ödeme alınmaz ve
                DHL’e gönderi iletilmez.
              </p>
              <button type="submit" className="cta w-full" disabled={busy}>
                {busy ? "iyzico açılıyor…" : "iyzico ile test ödemesi yap"}
              </button>
            </>
          )}
          {error && <p role="alert">{error}</p>}
          <Link href="/sepet" className="block underline">
            Sepete dön
          </Link>
        </aside>
      </form>
    </main>
  );
}

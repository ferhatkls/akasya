"use client";
import { useState } from "react";
import Link from "next/link";
import type { cart } from "@/lib/cart";
type Props = Pick<Awaited<ReturnType<typeof cart>>, "lines" | "total"> & {
  name: string;
  phone: string | null;
  addresses: {
    id: string;
    title: string;
    details: string;
    district: string;
    city: string;
  }[];
};
export default function Checkout({
  name,
  phone,
  lines,
  total,
  addresses,
}: Props) {
  const [courier, set] = useState(false),
    [id, pick] = useState(addresses[0]?.id);
  const selected = addresses.find((a) => a.id === id);
  return (
    <main className="customer wrap">
      <h1>Teslimat ve ödeme</h1>
      <div className="grid lg:grid-cols-[1fr_350px] gap-6 items-start">
        <div>
          <section className="box">
            <h3>İletişim</h3>
            <p>
              {name} · {phone || "Telefon girilmedi"}
            </p>
            <Link className="underline" href="/hesabim">
              Profilimi düzenle
            </Link>
          </section>
          <section className="box space-y-4">
            <h3>Teslimat şekli</h3>
            <div className="flex gap-2 flex-wrap">
              {["Şubeden teslim", "Kurye"].map((label, i) => (
                <button
                  key={label}
                  aria-pressed={courier === Boolean(i)}
                  onClick={() => set(Boolean(i))}
                  className={courier === Boolean(i) ? "cta" : "pill"}
                >
                  {label}
                </button>
              ))}
            </div>
            {courier ? (
              <>
                {addresses.length ? (
                  <label>
                    Kayıtlı adres
                    <select value={id} onChange={(e) => pick(e.target.value)}>
                      {addresses.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.title} · {a.district}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : (
                  <p>Henüz kayıtlı adresiniz yok.</p>
                )}
                {selected && (
                  <p>
                    {selected.details} · {selected.district} / {selected.city}
                  </p>
                )}
                <Link
                  className="inline-block underline"
                  href="/hesabim?bolum=adresler"
                >
                  Adreslerimi yönet
                </Link>
              </>
            ) : (
              <Link href="/subemiz" className="inline-block underline">
                Akasya · Şube bilgileri
              </Link>
            )}
          </section>
          <section className="box">
            <h3>Ödeme</h3>
            <p>
              Bu mağaza deneme aşamasında. Şu anda sipariş verilemez ve ödeme
              alınmaz.
            </p>
          </section>
        </div>
        <aside className="space-y-4">
          <h3>Sipariş özeti</h3>
          {lines.map((p) => (
            <p key={p.id} className="flex gap-3 justify-between">
              <span>
                {p.quantity} × {p.name}
              </span>
              <b>{p.amount}</b>
            </p>
          ))}
          <hr />
          <p>
            Teslimat ·{" "}
            {courier ? "Kurye ücreti henüz belirlenmedi" : "Şubeden teslim"}
          </p>
          <b className="block">Ürün toplamı {total}</b>
          <Link href="/sepet" className="underline">
            Sepete dön
          </Link>
        </aside>
      </div>
    </main>
  );
}

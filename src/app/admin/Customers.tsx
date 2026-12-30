"use client";
import { useConfirmation } from "@/components/ui/NoticeProvider";
import { useState, useActionState } from "react";
import Link from "next/link";
import Table from "./Table";
import { manageCustomer } from "./customer-actions";
type Row = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  active: boolean;
  demo: boolean;
  date: string;
  orders: number;
  addresses: number;
  favorites: number;
  spent: string;
};
export function CustomerList({ rows, query }: { rows: Row[]; query: string }) {
  const [q, set] = useState(query),
    [state, filter] = useState("all"),
    [orders, choose] = useState("all");
  const search = q.trim().toLocaleLowerCase("tr");
  const found = rows.filter(
    (c) =>
      (state === "all" || c.active === (state === "active")) &&
      (orders === "all" || c.orders > 0 === (orders === "yes")) &&
      ([c.name, c.email, c.phone]
        .join(" ")
        .toLocaleLowerCase("tr")
        .includes(search) ||
        (/^\+?[\d ()-]+$/.test(search) &&
          !!search.replace(/\D/g, "") &&
          c.phone?.replace(/\D/g, "").includes(search.replace(/\D/g, "")))),
  );
  return (
    <article>
      <div className="tools filters">
        <input
          type="search"
          aria-label="Müşteri ara"
          placeholder="Ad, e-posta veya telefon"
          value={q}
          onChange={(e) => set(e.target.value)}
        />
        <select
          aria-label="Hesap durumu"
          value={state}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="all">Tüm hesaplar</option>
          <option value="active">Aktif</option>
          <option value="inactive">Pasif</option>
        </select>
        <select
          aria-label="Sipariş filtresi"
          value={orders}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="all">Tüm müşteriler</option>
          <option value="yes">Siparişi olanlar</option>
          <option value="no">Siparişi olmayanlar</option>
        </select>
        <button
          className="tool"
          onClick={() => {
            set("");
            filter("all");
            choose("all");
          }}
        >
          Temizle
        </button>
      </div>
      <p className="my-4">
        {found.length} müşteri · Harcamaya yalnızca ödenmiş gerçek siparişler
        dahildir.
      </p>
      {found.length ? (
        <Table
          headers={[
            "Müşteri",
            "İletişim",
            "Durum",
            "Sipariş",
            "Harcama",
            "Adres",
            "Favori",
            "Üyelik",
            "",
          ]}
          rows={found.map((c) => [
            <b key="name">
              {c.name}
              {c.demo && <small>Deneme</small>}
            </b>,
            <div key="contact">
              {c.email}
              <small>{c.phone || "Telefon yok"}</small>
            </div>,
            c.active ? "Aktif" : "Pasif",
            c.orders,
            c.spent,
            c.addresses,
            c.favorites,
            c.date,
            <Link
              key="detail"
              className="tool inline-flex"
              href={"/admin/musteriler?id=" + encodeURIComponent(c.id)}
            >
              Detaylar
            </Link>,
          ])}
        />
      ) : (
        <p>Eşleşen müşteri yok.</p>
      )}
    </article>
  );
}
export function AccountControls({
  id,
  active,
  note,
}: {
  id: string;
  active: boolean;
  note: string;
}) {
  const ask = useConfirmation();
  const [msg, save, busy] = useActionState(manageCustomer, "");
  const [value, set] = useState(note);
  return (
    <article className="space-y-4">
      <form action={save}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="action" value="note" />
        <label>
          Yönetici notu
          <textarea
            rows={4}
            name="note"
            maxLength={2000}
            value={value}
            onChange={(e) => set(e.target.value)}
          />
        </label>
        <small>Bu not yalnızca yöneticiye görünür.</small>
        <button className="tool primary mt-3" disabled={busy}>
          Notu kaydet
        </button>
      </form>
      <form action={save}>
        <input type="hidden" name="id" value={id} />
        <input
          type="hidden"
          name="action"
          value={active ? "deactivate" : "activate"}
        />
        <button
          disabled={busy}
          className={active ? "tool text-[#973727]" : "tool"}
          onClick={async (e) => {
            if (!active) return;
            e.preventDefault();
            const button = e.currentTarget;
            if (
              await ask({
                title: "Hesap pasife alınsın mı?",
                message:
                  "Müşterinin tüm oturumları kapatılacak ve yeniden giriş yapması engellenecek.",
                action: "Pasife al",
              })
            )
              button.form?.requestSubmit(button);
          }}
        >
          {active ? "Hesabı pasife al" : "Hesabı etkinleştir"}
        </button>
      </form>
      {msg && <p role="status">{msg}</p>}
    </article>
  );
}

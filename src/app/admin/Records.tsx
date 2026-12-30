import Reviews from "./Reviews";
import { requireAdmin } from "@/lib/admin";
import { db, price } from "@/lib/db";
import { cancelledStage, paymentStates } from "@/lib/order";
import Link from "next/link";
import Table from "./Table";
import { AccountControls, CustomerList } from "./Customers";

const summary = {
  id: true,
  name: true,
  email: true,
  phone: true,
  createdAt: true,
  demo: true,
  active: true,
  _count: { select: { orders: true, addresses: true, favorites: true } },
} as const;
const amounts = {
  feeKurus: true,
  items: { select: { priceKurus: true, quantity: true } },
} as const;
type Total = {
  feeKurus: number;
  items: { priceKurus: number; quantity: number }[];
};
const total = (o: Total) =>
  o.items.reduce((n, i) => n + i.quantity * i.priceKurus, o.feeKurus);
const spent = (orders: Total[]) =>
  price(orders.reduce((n, o) => n + total(o), 0));
const date = (value: Date) =>
  value.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" });

export default async function Records({
  section,
  id,
  query = "",
}: {
  section: string;
  id?: string;
  query?: string;
}) {
  await requireAdmin();
  if (section === "yorumlar") return <Reviews />;
  if (!id) {
    const rows = await db.customer.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        ...summary,
        orders: {
          where: {
            payment: paymentStates.paid,
            isTest: false,
            status: { not: cancelledStage },
          },
          select: amounts,
        },
      },
    });
    return (
      <CustomerList
        query={query}
        rows={rows.map((c) => ({
          id: c.id,
          name: c.name,
          email: c.email,
          phone: c.phone,
          demo: c.demo,
          active: c.active,
          date: date(c.createdAt),
          ...c._count,
          spent: spent(c.orders),
        }))}
      />
    );
  }
  const c = await db.customer.findUnique({
    where: { id },
    select: {
      ...summary,
      adminNote: true,
      addresses: { orderBy: { updatedAt: "desc" } },
      orders: {
        orderBy: { createdAt: "desc" },
        select: {
          ...amounts,
          number: true,
          status: true,
          payment: true,
          isTest: true,
          createdAt: true,
        },
      },
    },
  });
  const back = (
    <Link className="underline" href="/admin/musteriler">
      ← Müşteri listesi
    </Link>
  );
  if (!c)
    return (
      <article>
        {back}
        <p>Müşteri bulunamadı.</p>
      </article>
    );
  return (
    <>
      {back}
      <div className="fields">
        <article className="space-y-3">
          <div className="line">
            <h2>{c.name}</h2>
            <span className="badge">{c.active ? "Aktif" : "Pasif"}</span>
          </div>
          <p>{c.email}</p>
          <p>{c.phone || "Telefon kayıtlı değil"}</p>
          <p>
            Üyelik tarihi · {date(c.createdAt)} {c.demo && " · Deneme hesabı"}
          </p>
          <p>
            {c._count.orders} sipariş · {c._count.favorites} favori ·{" "}
            {c._count.addresses} adres
          </p>
          <h3>
            Toplam harcama ·{" "}
            {spent(
              c.orders.filter(
                (o) =>
                  !o.isTest &&
                  o.payment === paymentStates.paid &&
                  o.status !== cancelledStage,
              ),
            )}
          </h3>
          <small>
            Test siparişleri ve ödemesi alınmamış siparişler hariçtir.
          </small>
        </article>
        <AccountControls
          key={c.id}
          id={c.id}
          active={c.active}
          note={c.adminNote}
        />
      </div>
      <article>
        <h2>Kayıtlı adresler</h2>
        {c.addresses.length ? (
          c.addresses.map((a) => (
            <div key={a.id} className="py-3">
              <b>{a.title}</b>
              <p>
                {a.details} · {a.district} / {a.city}
              </p>
            </div>
          ))
        ) : (
          <p>Kayıtlı adres yok.</p>
        )}
      </article>
      <article>
        <h2>Sipariş geçmişi</h2>
        {c.orders.length ? (
          <Table
            headers={["Sipariş", "Tarih", "Durum", "Ödeme", "Toplam"]}
            rows={c.orders.map((o) => [
              <Link
                className="underline"
                key={o.number}
                href={"/admin/siparisler?id=" + encodeURIComponent(o.number)}
              >
                #{o.number} ↗
              </Link>,
              date(o.createdAt),
              o.status,
              o.payment,
              price(total(o)),
            ])}
          />
        ) : (
          <p>Henüz sipariş yok.</p>
        )}
      </article>
    </>
  );
}

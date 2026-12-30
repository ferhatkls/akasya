import ReviewForm from "./ReviewForm";
import { dhlTracking, orderStages, paymentStates } from "@/lib/order";
import Link from "next/link";
import {
  hash,
  sessionName,
  requireCustomer,
  favoriteIds,
} from "@/lib/customer";
import { catalog, db, price } from "@/lib/db";
import { signOut } from "@/app/actions/customer";
import ProductGrid from "@/components/sections/ProductGrid";
import { cookies } from "next/headers";
import { AccountForm, SecurityForms } from "./Forms";
import { CustomerMessages } from "./Messages";
const tabs = [
  ["profil", "Profilim", "person"],
  ["adresler", "Adreslerim", "location_on"],
  ["favoriler", "Favorilerim", "favorite"],
  ["siparisler", "Siparişlerim", "shopping_bag"],
  ["mesajlar", "Mesajlarım", "chat_bubble"],
  ["sepet", "Sepetim", "shopping_cart"],
  ["guvenlik", "Profil ayarları", "settings"],
];
async function Content({ tab, order }: { tab: string; order?: string }) {
  const user = await requireCustomer(),
    customerId = user.id;
  if (tab === "guvenlik") {
    const tokenHash = hash((await cookies()).get(sessionName)!.value);
    const count = await db.customerSession.count({
      where: {
        customerId,
        tokenHash: { not: tokenHash },
        expiresAt: { gt: new Date() },
      },
    });
    return (
      <SecurityForms
        count={count}
        email={user.email}
        sandbox={user.demo && user.id.startsWith("sandbox-")}
        verified={!!user.emailVerifiedAt}
      />
    );
  }
  if (tab === "adresler") {
    const addresses = await db.address.findMany({
      where: { customerId },
      orderBy: { updatedAt: "desc" },
      select: {
        title: true,
        city: true,
        district: true,
        details: true,
        id: true,
      },
    });
    return (
      <>
        {addresses.map((a) => (
          <details
            className="box"
            key={a.id + a.title + a.details + a.city + a.district}
          >
            <summary className="cursor-pointer font-medium">
              {a.title} · {a.district}, {a.city} — Düzenle
            </summary>
            <AccountForm address={a} />
          </details>
        ))}
        <div className="box">
          <h3>Yeni adres</h3>
          <AccountForm key={addresses.length} />
        </div>
      </>
    );
  }
  if (tab === "favoriler") {
    const [ids, { products }] = await Promise.all([favoriteIds(), catalog()]);
    const items = products.filter((p) => ids.has(p.id));
    return items.length ? (
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <ProductGrid mode="Detail" items={items} />
      </div>
    ) : (
      <Empty title="Henüz favori ürününüz yok." />
    );
  }
  if (tab === "siparisler") {
    const orders = await db.order.findMany({
      where: {
        customerId,
        ...(process.env.NODE_ENV === "development" ? {} : { isTest: false }),
      },
      include: {
        items: {
          include: { review: { select: { hidden: true, stars: true } } },
        },
        history: { orderBy: { id: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    });
    return orders.length ? (
      orders.map((o) => (
        <details className="box" key={o.id} open={o.number === order}>
          <summary className="cursor-pointer">
            {o.isTest && (
              <span className="inline-block bg-light-secondary rounded-full px-3 py-1 mr-2 text-xs">
                Test siparişi
              </span>
            )}{" "}
            #{o.number} ·{" "}
            {o.createdAt.toLocaleDateString("tr-TR", {
              timeZone: "Europe/Istanbul",
            })}{" "}
            · {o.status} ·{" "}
            {price(
              o.items.reduce(
                (s, p) => s + p.priceKurus * p.quantity,
                o.feeKurus,
              ),
            )}
          </summary>
          {o.items.map((p) => (
            <div className="my-3" key={p.id}>
              {p.quantity} × {p.name} · {price(p.priceKurus * p.quantity)}
              {o.status === orderStages[4] &&
                (o.payment === paymentStates.paid || o.isTest) &&
                (p.review ? (
                  <small className="block">
                    {p.review.stars}/5 ·{" "}
                    {p.review.hidden
                      ? "Yorumunuz yayından kaldırıldı"
                      : "Yorumunuz yayında"}
                  </small>
                ) : (
                  <ReviewForm item={p.id} />
                ))}
            </div>
          ))}
          <section className="border-y py-4 my-4 space-y-1 break-words">
            <b>
              {o.delivery} · {price(o.feeKurus)}
            </b>
            <p>
              {o.recipientName} · {o.recipientPhone}
            </p>
            <p>{o.address}</p>
            {o.trackingNumber && <p>DHL takip numarası · {o.trackingNumber}</p>}
            {(o.status === orderStages[3] || o.status === orderStages[4]) && (
              <a
                href={dhlTracking}
                target="_blank"
                rel="noopener noreferrer"
                className="block underline"
              >
                DHL’de kargoyu takip et ↗
              </a>
            )}
            {o.note && <p>Notunuz · {o.note}</p>}
            <p>
              {o.isTest
                ? (o.id.startsWith("sandbox-")
                    ? "iyzico Sandbox"
                    : "Test ödemesi") + " · Gerçek ödeme alınmadı."
                : o.payment}
            </p>
          </section>
          <h3>Sipariş geçmişi</h3>
          <ol className="space-y-2 my-4">
            {o.history.map((h) => (
              <li key={h.id}>
                <b>{h.status}</b>
                <small>
                  {h.createdAt.toLocaleString("tr-TR", {
                    timeZone: "Europe/Istanbul",
                  })}
                </small>
              </li>
            ))}
          </ol>
          <p>
            Sipariş değişikliği, iptal veya iade için{" "}
            <Link className="underline" href="/iletisim?konu=iade">
              fırınımızla iletişime geçin
            </Link>
            .
          </p>
        </details>
      ))
    ) : (
      <Empty title="Henüz siparişiniz yok." />
    );
  }
  if (tab === "mesajlar") {
    const rows = await db.message.findMany({
      where: { customerId },
      include: { replies: { orderBy: { createdAt: "asc" } } },
      orderBy: { updatedAt: "desc" },
    });
    const formatDate = (d: Date) =>
      d.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" });
    return (
      <CustomerMessages
        messages={rows.map((m) => ({
          id: m.id,
          subject: m.subject,
          body: m.body,
          customerRead: m.customerRead,
          date: formatDate(m.createdAt),
          replies: m.replies.map((r) => ({
            id: r.id,
            sender: r.sender,
            body: r.body,
            date: formatDate(r.createdAt),
          })),
        }))}
      />
    );
  }
  return (
    <div className="box">
      <h3>Kişisel bilgiler</h3>
      <small>
        Üyelik tarihi · {user.createdAt.toLocaleDateString("tr-TR")}
      </small>
      <AccountForm
        profile={{ name: user.name, email: user.email, phone: user.phone }}
      />
    </div>
  );
}
function Empty({ title }: { title: string }) {
  return (
    <div className="box text-center">
      <p className="mb-6">{title}</p>
      <Link href="/urunler" className="cta">
        Ürünleri keşfet
      </Link>
    </div>
  );
}
export default async function Account({
  searchParams,
}: {
  searchParams: Promise<{ bolum?: string; siparis?: string }>;
}) {
  const user = await requireCustomer(),
    [{ bolum, siparis }, unreadMessages] = await Promise.all([
      searchParams,
      db.message.count({
        where: { customerId: user.id, customerRead: false },
      }),
    ]),
    active = tabs.find((t) => t[0] !== "sepet" && t[0] === bolum) ?? tabs[0];
  return (
    <main className="customer wrap">
      <h1>Hesabım</h1>
      <div className="account">
        <aside>
          <div className="flex items-center gap-3 mb-5">
            <span className="rounded-full grid place-items-center bg-soft-mint w-11 h-11 shrink-0 font-semibold">
              {user.name.slice(0, 1).toLocaleUpperCase("tr")}
            </span>
            <div className="break-all">
              <b>{user.name}</b>
              <small>{user.email}</small>
            </div>
          </div>
          <nav>
            {tabs.map(([key, label, icon]) => (
              <Link
                key={key}
                aria-current={active[0] === key ? "page" : undefined}
                href={key === "sepet" ? "/sepet" : "/hesabim?bolum=" + key}
              >
                <span className="material-symbols-outlined">{icon}</span>
                {label}
                {key === "mesajlar" && unreadMessages > 0 && (
                  <b className="ml-auto rounded-lg bg-[#dbe5bf] px-2 py-0.5 text-xs text-[#233e30]">
                    {unreadMessages}
                  </b>
                )}
              </Link>
            ))}
          </nav>
          <form action={signOut}>
            <button className="underline mt-5">Çıkış yap</button>
          </form>
        </aside>
        <section className="min-w-0">
          <h2>{active[1]}</h2>
          {user.demo && (
            <p className="mb-4 text-sm">
              Deneme hesabı · Yalnızca örnek iletişim ve adres bilgileri
              kullanın.
            </p>
          )}
          <Content tab={active[0]} order={siparis} />
        </section>
      </div>
    </main>
  );
}

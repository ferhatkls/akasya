import { sandboxReady } from "@/lib/iyzico";
import { storeSettings } from "@/lib/store-settings";
import StoreForm from "./StoreForm";
import SitePages from "./SitePages";
import SessionList from "./SessionList";
import ShippingForm from "./ShippingForm";
import { requireAdmin } from "@/lib/admin";
import { db, catalog } from "@/lib/db";
import Security from "./Security";
import { services } from "./fields";
import { Editor, Inbox } from "./Content";
import { getSales, counters } from "./data";
import Reports from "./Reports";
import "./workspace.css";
async function DashboardReport() {
  const [sales, { products, categories }, counts, settings] = await Promise.all(
    [getSales("reports"), catalog(true), counters(), storeSettings()],
  );
  const clients = new Map<string, number>();
  const rows = sales.map((o) => {
    if (!clients.has(o.email)) clients.set(o.email, clients.size + 1);
    return {
      id: o.id,
      date: o.timestamp,
      name: String(clients.get(o.email)),
      total: o.payment === "Ödendi" ? o.total : 0,
      amount: o.total,
      method: o.method,
      status: o.status,
      delivery: o.delivery,
      items: o.items.map(({ name, qty, amount }) => ({ name, qty, amount })),
    };
  });
  return (
    <Reports
      threshold={settings.lowStock}
      now={Date.now()}
      rows={rows}
      unread={counts.mesajlar}
      products={products.map(
        ({ name, category, stock, price, description }) => ({
          name,
          category:
            categories.find((c) => c.slug === category)?.name ?? category,
          stock,
          price,
          description,
        }),
      )}
    />
  );
}
async function Messages({ unread }: { unread: boolean }) {
  await requireAdmin();
  const rows = await db.message.findMany({
    orderBy: { updatedAt: "desc" },
    include: { replies: { orderBy: { createdAt: "asc" } } },
  });
  const formatDate = (d: Date) =>
    d.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" });
  return (
    <Inbox
      unread={unread}
      messages={rows.map((m) => ({
        id: m.id,
        body: m.body,
        read: m.read,
        name: m.name,
        email: m.email ?? "",
        phone: m.phone ?? "",
        subject: m.subject,
        hasAccount: Boolean(m.customerId),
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
async function Shipping() {
  await requireAdmin();
  const [store, shipping] = await Promise.all([
    storeSettings(),
    db.shippingSettings.findUniqueOrThrow({ where: { id: 1 } }),
  ]);
  return (
    <>
      <StoreForm settings={store} />
      <ShippingForm settings={shipping} />
    </>
  );
}
async function BlogAdmin() {
  await requireAdmin();
  const [posts, products] = await Promise.all([
    db.blogPost.findMany({ orderBy: [{ createdAt: "desc" }, { id: "asc" }] }),
    db.product.findMany({ select: { image: true } }),
  ]);
  const images = Array.from(
    new Set([...products, ...posts].map((p) => p.image)),
  );
  return (
    <Editor
      posts={posts.map(({ createdAt, updatedAt, ...p }) => ({
        ...p,
        version: updatedAt.toISOString(),
      }))}
      images={images}
    />
  );
}
export default function Workspace({
  section,
  unread,
}: {
  section: string;
  unread: boolean;
}) {
  if (section === "sayfalar")
    return (
      <div className="workspace">
        <SitePages />
      </div>
    );
  if (section === "blog")
    return (
      <div className="workspace">
        <BlogAdmin />
      </div>
    );
  if (section === "guvenlik")
    return (
      <div className="workspace">
        <Security />
        <SessionList />
      </div>
    );
  const screens: Record<string, React.ReactNode> = {
    mesajlar: <Messages unread={unread} />,
    raporlar: <DashboardReport />,
    entegrasyonlar: (
      <article>
        <h2>Harici servisler</h2>
        <p>
          Gerçek ödeme ve otomatik kargo takibi henüz kullanılamıyor. Müşteriler
          takip numarasıyla DHL sayfasına gidebilir.
        </p>
        {[
          ...services.map((s) => s.title),
          "DHL Kargo",
          "e-Fatura",
          "Looker Studio",
        ].map((name) => (
          <div className="flex justify-between gap-3 border-b py-3" key={name}>
            <strong>{name}</strong>
            <span>
              {name.startsWith("iyzico") && sandboxReady()
                ? "Sandbox yapılandırıldı"
                : "Bağlı değil"}
            </span>
          </div>
        ))}
      </article>
    ),
  };

  return (
    <div className="workspace" key={section}>
      {section === "ayarlar" && <Shipping />}

      {section === "mesajlar" && (
        <div className="notice" role="note">
          <b>E-posta bildirimi henüz bağlı değil</b>
          <p>
            Site mesajları ve yanıtlar Supabase’e kaydedilir; üye müşteriler
            yanıtları Hesabım › Mesajlarım bölümünde görür. Giriş yapmadan yazan
            misafirlere otomatik e-posta gönderimi Resend / SMTP bağlandığında
            eklenecek.
          </p>
        </div>
      )}
      {screens[section]}
    </div>
  );
}

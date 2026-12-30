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
import { channelOf, included, channels } from "./sales-channels";
import { orderStages } from "@/lib/order";
import { counters } from "./data";
import Reports from "./Reports";
import "./workspace.css";
async function DashboardReport() {
  await requireAdmin();
  const [sales, { products, categories }, counts, settings] = await Promise.all(
    [
      db.order.findMany({
        select: {
          number: true,
          createdAt: true,
          customerId: true,
          method: true,
          payment: true,
          status: true,
          isTest: true,
          delivery: true,
          feeKurus: true,
          items: {
            select: {
              productId: true,
              name: true,
              quantity: true,
              priceKurus: true,
            },
          },
          history: {
            where: { status: orderStages[2] },
            orderBy: { id: "asc" },
            take: 1,
            select: { createdAt: true },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      catalog(true),
      counters(),
      storeSettings(),
    ],
  );
  const customers = new Map<string, number>();
  const rows = sales.map((o) => {
    if (o.customerId && !customers.has(o.customerId))
      customers.set(o.customerId, customers.size + 1);
    const items = o.items.map((i) => ({
      id: i.productId,
      name: i.name,
      qty: i.quantity,
      amount: i.quantity * i.priceKurus,
    }));
    return {
      id: o.number,
      date: o.createdAt.getTime(),
      customer: o.customerId ? customers.get(o.customerId)! : null,
      channel: channelOf(o),
      counted: included(o),
      status: o.status,
      delivery: o.delivery,
      fee: o.feeKurus,
      amount: items.reduce((a, i) => a + i.amount, o.feeKurus),
      payment: o.isTest ? "Onaylandı" : o.payment,
      method: o.isTest ? "Online" : o.method,
      packed: o.history[0]?.createdAt.getTime() ?? null,
      items,
    };
  });
  const names = new Map(categories.map((c) => [c.id, c.name]));
  return (
    <Reports
      threshold={settings.lowStock}
      now={Date.now()}
      rows={rows}
      channels={channels(sales)}
      unread={counts.mesajlar}
      products={products.map(
        ({ id, name, categoryId, stock, priceKurus, description }) => ({
          id,
          name,
          category: names.get(categoryId ?? "") ?? "Kategorisiz",
          stock,
          priceKurus,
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

import { storeSettings } from "@/lib/store-settings";
import StoreForm from "./StoreForm";
import SitePages from "./SitePages";
import SessionList from "./SessionList";
import ShippingForm from "./ShippingForm";
import { requireAdmin } from "@/lib/admin";
import { db, catalog } from "@/lib/db";
import Security from "./Security";
import { Settings } from "./Settings";
import { Editor, Inbox } from "./Content";
import { getSales, counters } from "./data";
import Reports from "./Reports";
import "./workspace.css";
async function DashboardReport() {
  const [sales, { products, categories }, counts, settings] = await Promise.all(
    [getSales(), catalog(true), counters(), storeSettings()],
  );
  const clients = new Map<string, number>();
  const rows = sales
    .filter((o) => !o.isTest && o.method !== "Telefon")
    .map((o) => {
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
async function Messages() {
  await requireAdmin();
  const rows = await db.message.findMany({
    orderBy: { updatedAt: "desc" },
    include: { replies: { orderBy: { createdAt: "asc" } } },
  });
  const formatDate = (d: Date) =>
    d.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" });
  return (
    <Inbox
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
  return (
    <>
      <StoreForm settings={await storeSettings()} />
      <ShippingForm
        settings={await db.shippingSettings.findUniqueOrThrow({
          where: { id: 1 },
        })}
      />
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
export default function Workspace({ section }: { section: string }) {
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
    mesajlar: <Messages />,
    raporlar: <DashboardReport />,
    ayarlar: <Settings integration={false} />,
    entegrasyonlar: <Settings integration />,
  };
  const partial = section === "raporlar";
  return (
    <div className="workspace" key={section}>
      {section === "ayarlar" && <Shipping />}

      {section === "mesajlar" ? (
        <div className="notice" role="note">
          <b>E-posta bildirimi henüz bağlı değil</b>
          <p>
            Site mesajları ve yanıtlar Supabase’e kaydedilir; üye müşteriler
            yanıtları Hesabım › Mesajlarım bölümünde görür. Giriş yapmadan yazan
            misafirlere otomatik e-posta gönderimi Resend / SMTP bağlandığında
            eklenecek.
          </p>
        </div>
      ) : (
        <div className="notice" role="note">
          <b>
            {section === "ayarlar"
              ? "Diğer ayarlar · Önizleme"
              : partial
                ? "Kısmi bağlantı"
                : "Önizleme · API bağlantısı yok"}
          </b>
          <p>
            {section === "raporlar"
              ? "Sipariş, stok ve mesajlar Supabase’den okunuyor. Fatura, indirim, hazırlık süresi, il ve ziyaretçi verileri bağlı değil."
              : "Örnek içerik gösteriliyor. Değişiklikler yalnızca bu ekranda görünür, kaydedilmez ve mağazaya yansımaz."}{" "}
            {["entegrasyonlar", "ayarlar"].includes(section) &&
              "Gerçek şifre veya API anahtarı girmeyin."}
          </p>
        </div>
      )}
      {screens[section]}
    </div>
  );
}

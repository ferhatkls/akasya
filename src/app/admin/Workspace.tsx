import { db, catalog } from "@/lib/db";
import { Settings, Security, Logs } from "./Settings";
import { Editor, Inbox } from "./Content";
import { getSales, counters } from "./data";
import Reports from "./Reports";
import "./workspace.css";
async function DashboardReport() {
  const [sales, { products, categories }, counts] = await Promise.all([
    getSales(),
    catalog(true),
    counters(),
  ]);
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
  const rows = await db.message.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <Inbox
      messages={rows.map(({ createdAt, id, body, read, name }) => ({
        id,
        body,
        read,
        name,
        date: createdAt.toLocaleString("tr-TR", {
          timeZone: "Europe/Istanbul",
        }),
        source: "Site formu",
      }))}
    />
  );
}
export default function Workspace({ section }: { section: string }) {
  const screens: Record<string, React.ReactNode> = {
    blog: <Editor blog />,
    sayfalar: <Editor blog={false} />,
    mesajlar: <Messages />,
    raporlar: <DashboardReport />,
    ayarlar: <Settings integration={false} />,
    entegrasyonlar: <Settings integration />,
    guvenlik: <Security />,
    loglar: <Logs />,
  };
  const partial = section === "raporlar" || section === "mesajlar";
  return (
    <div className="workspace" key={section}>
      <div className="notice" role="note">
        <b>{partial ? "Kısmi bağlantı" : "Önizleme · API bağlantısı yok"}</b>
        <p>
          {section === "raporlar"
            ? "Sipariş, stok ve mesajlar Supabase’den okunuyor. Fatura, indirim, hazırlık süresi, il ve ziyaretçi verileri bağlı değil."
            : section === "mesajlar"
              ? "Site mesajları Supabase’den okunuyor. Örnek konuşmalar ayrıdır. Kanal, yanıt ve durum API’leri bağlı değil. Yanıtlar gönderilmez."
              : "Örnek içerik gösteriliyor. Değişiklikler yalnızca bu ekranda görünür, kaydedilmez ve mağazaya yansımaz."}{" "}
          {["guvenlik", "entegrasyonlar", "ayarlar"].includes(section) &&
            "Gerçek şifre veya API anahtarı girmeyin."}
        </p>
      </div>
      {screens[section]}
    </div>
  );
}

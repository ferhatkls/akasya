import { storeSettings } from "@/lib/store-settings";
import Logs from "../Logs";
import { actionablePayments, productionStages } from "@/lib/order";
import { requireAdmin } from "@/lib/admin";
import Link from "next/link";
import { notFound } from "next/navigation";
import { groups } from "../navigation";
import { db, catalog } from "@/lib/db";
import { getSales } from "../data";
import OrderBook from "../OrderBook";
import Records from "../Records";
import Workspace from "../Workspace";
import CatalogPanel from "../CatalogPanel";
import { Board } from "../Operations";
import { Coupons, Gifts } from "../Marketing";
import "../workspace.css";
import "../operations.css";
async function Screen({
  section,
  q,
  stok,
  id,
}: {
  section: string;
  q?: string;
  stok?: string;
  id?: string;
}) {
  if (section === "hediye-cekleri") return <Gifts />;
  if (section === "uretim") {
    const sales = await getSales();
    return (
      <Board
        tickets={sales
          .reverse()
          .filter(
            (o) =>
              actionablePayments.some((v) => v === o.payment) &&
              productionStages.some((stage) => stage === o.status),
          )
          .map(
            ({
              id,
              name,
              method,
              isTest,
              delivery,
              note,
              day,
              time,
              status,
              items,
            }) => ({
              id,
              name,
              method,
              isTest,
              delivery,
              note,
              day,
              time,
              status,
              items: items.map(({ name, qty }) => ({ name, qty })),
            }),
          )}
      />
    );
  }
  if (section === "siparisler") {
    const [data, sales, rules] = await Promise.all([
      catalog(true),
      getSales(),
      db.shippingSettings.findUniqueOrThrow({
        where: { id: 1 },
        select: { minimumKurus: true, feeKurus: true, freeFromKurus: true },
      }),
    ]);
    return (
      <OrderBook
        rules={rules}
        products={data.products.filter((p) => p.active)}
        sales={sales}
        initial={id}
        key={id}
      />
    );
  }
  const data = await catalog(true);
  if (section === "kuponlar")
    return <Coupons categories={data.categories.map((c) => c.name)} />;
  return (
    <CatalogPanel
      threshold={(await storeSettings()).lowStock}
      key={section + q + stok}
      {...data}
      category={section === "kategoriler"}
      low={stok === "az"}
      query={q ?? ""}
    />
  );
}
export default async function Section({
  params,
  searchParams,
}: {
  params: Promise<{ section: string }>;
  searchParams: Promise<{
    q?: string;
    stok?: string;
    sayfa?: string;
    id?: string;
  }>;
}) {
  const { section } = await params;
  const group = groups.find(([, items]) =>
    items.some(([slug]) => slug === section),
  );
  const item = group?.[1].find(([slug]) => slug === section);
  if (!group || !item) notFound();
  await requireAdmin();
  const { q, stok, id, sayfa } = await searchParams;
  return (
    <>
      <Link href="/admin">← Genel Bakış</Link>
      <div className="line mt-5">
        <h1>{item[1]}</h1>
      </div>
      {section === "loglar" ? (
        <Logs query={q} page={sayfa} />
      ) : ["Sistem", "İçerik"].includes(group[0]) ? (
        <Workspace section={section} />
      ) : ["musteriler", "yorumlar"].includes(section) ? (
        <div className="workspace">
          <Records section={section} id={id} query={q} />
        </div>
      ) : (
        <div
          key={section}
          className={section === "siparisler" ? "" : "workspace operations"}
        >
          <Screen section={section} q={q} stok={stok} id={id} />
        </div>
      )}
    </>
  );
}

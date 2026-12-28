import { requireAdmin } from "@/lib/admin";
import Link from "next/link";
import { notFound } from "next/navigation";
import { groups } from "../navigation";
import { catalog } from "@/lib/db";
import { getSales } from "../data";
import OrderBook from "../OrderBook";
import Records from "../Records";
import Workspace from "../Workspace";
import CatalogPanel from "../CatalogPanel";
import { Board, Returns } from "../Operations";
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
  if (section === "iadeler") return <Returns />;
  if (section === "hediye-cekleri") return <Gifts />;
  if (section === "uretim") {
    const sales = await getSales();
    return (
      <Board
        tickets={sales
          .filter((o) =>
            ["Onaylandı", "Hazırlanıyor", "Paketleniyor", "Hazır"].includes(
              o.status,
            ),
          )
          .map(
            ({ id, name, slot, delivery, note, day, time, status, items }) => ({
              id,
              name,
              slot,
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
    const [data, sales] = await Promise.all([catalog(true), getSales()]);
    return (
      <OrderBook products={data.products} sales={sales} initial={id} key={id} />
    );
  }
  const data = await catalog(true);
  if (section === "kuponlar")
    return <Coupons categories={data.categories.map((c) => c.name)} />;
  return (
    <CatalogPanel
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
  searchParams: Promise<{ q?: string; stok?: string; id?: string }>;
}) {
  const { section } = await params;
  const group = groups.find(([, items]) =>
    items.some(([slug]) => slug === section),
  );
  const item = group?.[1].find(([slug]) => slug === section);
  if (!group || !item) notFound();
  await requireAdmin();
  const { q, stok, id } = await searchParams;
  return (
    <>
      <Link href="/admin">← Genel Bakış</Link>
      <div className="line mt-5">
        <h1>{item[1]}</h1>
      </div>
      {["Sistem", "İçerik"].includes(group[0]) ? (
        <Workspace section={section} />
      ) : ["musteriler", "yorumlar"].includes(section) ? (
        <article>
          <Records section={section} />
        </article>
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

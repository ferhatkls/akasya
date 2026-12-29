import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import Link from "next/link";
import ReviewControl from "./ReviewControl";

export default async function Reviews() {
  await requireAdmin();
  const rows = await db.review.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      item: {
        select: {
          name: true,
          order: {
            select: { recipientName: true, number: true, isTest: true },
          },
        },
      },
    },
  });
  return (
    <>
      <article>
        <h2>Ürün yorumları</h2>
        <p>
          {rows.filter((x) => !x.hidden).length} yayında ·{" "}
          {rows.filter((x) => x.hidden).length} yayından kaldırıldı
        </p>
        {!rows.length && <p>Henüz yorum yok.</p>}
      </article>
      {rows.map((r) => (
        <article key={r.itemId} className="space-y-3">
          <div className="line">
            <h2>
              {r.item.name} · {r.stars}/5
            </h2>
            <span className="badge">
              {r.hidden ? "Yayından kaldırıldı" : "Yayında"}
            </span>
          </div>
          <p>
            {r.item.order.recipientName} ·{" "}
            {r.createdAt.toLocaleDateString("tr-TR", {
              timeZone: "Europe/Istanbul",
            })}{" "}
            ·{" "}
            <Link
              className="underline"
              href={
                "/admin/siparisler?id=" +
                encodeURIComponent(r.item.order.number)
              }
            >
              {r.item.order.isTest ? "Test siparişi " : ""}#
              {r.item.order.number}
            </Link>
          </p>
          <p className="whitespace-pre-line break-words">{r.body}</p>
          <ReviewControl item={r.itemId} hidden={r.hidden} />
        </article>
      ))}
    </>
  );
}

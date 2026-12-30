"use client";
import { useConfirmation } from "@/components/ui/NoticeProvider";
import ImagePicker from "./ImagePicker";
import { useState, useTransition } from "react";
import Link from "next/link";
import type { Faq } from "@/lib/site-pages";
import { savePage } from "./page-actions";
const labels: Record<string, string> = {
  brand: "Üst etiket",
  title: "Sayfa başlığı",
  intro: "Giriş metni",
  description: "İkinci paragraf",
  section: "Ürün bölümü başlığı",
  first: "1. kart başlığı",
  firstText: "1. kart metni",
  second: "2. kart başlığı",
  secondText: "2. kart metni",
  third: "3. kart başlığı",
  thirdText: "3. kart metni",
  gallery: "Galeri başlığı",
  caption: "Galeri açıklaması",
  button: "Ürün bağlantısı metni",
  hours: "Çalışma saatleri",
  address: "Adres",
  phone: "Telefon",
  instagram: "Instagram kullanıcı adı",
  google: "Google Haritalar bağlantısı",
  returnsTitle: "İptal ve iade iletişim başlığı",
  returnsIntro: "İptal ve iade iletişim metni",
  body: "Bölümler",
  image1: "Ana görsel",
  image2: "Galeri 1",
  image3: "Galeri 2",
  image4: "Galeri 3",
  alt1: "Ana görsel açıklaması",
  alt2: "Galeri 1 açıklaması",
  alt3: "Galeri 2 açıklaması",
  alt4: "Galeri 3 açıklaması",
};
type Page = {
  slug: string;
  title: string;
  version: number;
  fields: Record<string, string>;
  questions: Faq[];
  legal: boolean;
};
function Questions({ initial }: { initial: Faq[] }) {
  const ask = useConfirmation();
  const [items, set] = useState(() =>
    initial.map((q, i) => ({ ...q, id: String(i) })),
  );
  function move(i: number, to: number) {
    const next = items.slice();
    next.splice(to, 0, ...next.splice(i, 1));
    set(next);
  }
  return (
    <div className="space-y-4">
      <p>Soruları sıralayıp düzenledikten sonra değişiklikleri kaydedin.</p>
      {items.map((q, i) => (
        <section key={q.id} className="rounded-xl border p-4">
          <div className="line">
            <b>{i + 1}. soru</b>
            <div className="tools">
              <button
                type="button"
                className="tool"
                disabled={!i}
                onClick={() => move(i, i - 1)}
              >
                Yukarı
              </button>
              <button
                type="button"
                className="tool"
                disabled={i === items.length - 1}
                onClick={() => move(i, i + 1)}
              >
                Aşağı
              </button>
              <button
                type="button"
                className="tool"
                onClick={async () => {
                  if (
                    await ask({
                      title: "Soru kaldırılsın mı?",
                      message:
                        "Bu soru ve yanıtı listeden kaldırılacak. Değişiklik kaydettiğinizde yayınlanacak.",
                      action: "Kaldır",
                    })
                  )
                    set(items.filter((x) => x.id !== q.id));
                }}
              >
                Sil
              </button>
            </div>
          </div>
          <label>
            Soru
            <input
              name="question"
              defaultValue={q.question}
              required
              maxLength={300}
            />
          </label>
          <label>
            Yanıt
            <textarea
              name={"answer" + i}
              defaultValue={q.answer}
              required
              rows={3}
              maxLength={3000}
            />
          </label>
          <div className="fields">
            <label>
              Site içi bağlantı
              <input
                name={"href" + i}
                placeholder="/urunler"
                defaultValue={q.href}
              />
            </label>
            <label>
              Bağlantı metni
              <input name={"label" + i} defaultValue={q.label} />
            </label>
          </div>
        </section>
      ))}
      <button
        className="tool"
        type="button"
        onClick={() =>
          set([
            ...items,
            {
              id: crypto.randomUUID(),
              question: "",
              answer: "",
              href: "",
              label: "",
            },
          ])
        }
      >
        + Soru ekle
      </button>
    </div>
  );
}
export default function PageEditor({
  pages,
  images,
}: {
  pages: Page[];
  images: string[];
}) {
  const ask = useConfirmation();
  const [slug, select] = useState(pages[0].slug);
  const [status, tell] = useState("");
  const [busy, start] = useTransition();
  const [dirty, mark] = useState(false);
  const page = pages.find((p) => p.slug === slug)!;
  return (
    <>
      <article>
        <div className="line">
          <h2>İçerik sayfaları</h2>
          <Link
            className="tool"
            target="_blank"
            href={(page.legal ? "/yasal/" : "/") + slug}
          >
            Mağazada aç ↗
          </Link>
        </div>
        <label>
          Sayfa seçin
          <select
            value={slug}
            disabled={busy}
            onChange={async (e) => {
              const next = e.currentTarget.value;
              if (
                dirty &&
                !(await ask({
                  title: "Sayfadan ayrılmak istiyor musunuz?",
                  message:
                    "Bu sayfadaki kaydedilmemiş değişiklikler kaybolacak.",
                  action: "Kaydetmeden geç",
                }))
              )
                return;
              select(next);
              tell("");
              mark(false);
            }}
          >
            {[false, true].map((legal) => (
              <optgroup
                key={String(legal)}
                label={legal ? "Yasal metinler" : "Kurumsal"}
              >
                {pages
                  .filter((p) => p.legal === legal)
                  .map((p) => (
                    <option key={p.slug} value={p.slug}>
                      {p.title}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </label>
      </article>
      <article>
        <h2>{page.title}</h2>
        {page.legal && (
          <p className="notice">
            Her bölüm başlığına ## ve bir boşlukla başlayın. Metni sonraki
            satıra yazın. Mağazadaki taslak uyarısı korunur.
          </p>
        )}
        {slug === "iletisim" && (
          <p className="hint">
            Adres, telefon ve sosyal medya bilgileri mağaza genelinde
            güncellenir.
          </p>
        )}
        <form
          key={slug + ":" + page.version}
          onChange={() => mark(true)}
          onClick={(e) => {
            if ((e.target as HTMLElement).closest('button[type="button"]'))
              mark(true);
          }}
          onSubmit={(e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            tell("");
            start(async () => {
              try {
                const error = await savePage(form);
                tell(error || "Değişiklikler kaydedildi.");
                if (!error) mark(false);
              } catch {
                tell("Kaydedilemedi. Bağlantıyı kontrol edip tekrar deneyin.");
              }
            });
          }}
        >
          <fieldset disabled={busy}>
            <input name="slug" type="hidden" value={slug} />
            <input name="version" type="hidden" value={page.version} />
            {slug === "sss" ? (
              <Questions initial={page.questions} />
            ) : (
              <div className="fields">
                {Object.keys(labels)
                  .filter((key) => Object.hasOwn(page.fields, key))
                  .map((key) => [key, page.fields[key]])
                  .map(([key, value]) =>
                    key.startsWith("image") ? (
                      <ImagePicker
                        label={labels[key]}
                        key={key}
                        name={key}
                        value={value}
                        images={images}
                      />
                    ) : (
                      <label key={key} className={key === "body" ? "wide" : ""}>
                        {labels[key] ?? key}
                        {key === "body" || value.length > 65 ? (
                          <textarea
                            required
                            name={key}
                            rows={key === "body" ? 22 : 4}
                            defaultValue={value}
                          />
                        ) : (
                          <input required name={key} defaultValue={value} />
                        )}
                      </label>
                    ),
                  )}
              </div>
            )}
            <button className="tool primary mt-5" disabled={busy}>
              {busy ? "Kaydediliyor…" : "Değişiklikleri kaydet"}
            </button>
          </fieldset>
        </form>
        {status && (
          <p role="status" className="mt-3">
            {status}
          </p>
        )}
      </article>
    </>
  );
}

"use client";
import { useConfirmation } from "@/components/ui/NoticeProvider";
import ImagePicker from "./ImagePicker";
import { useState, useTransition } from "react";
import Link from "next/link";
import type { Faq, HomeContent } from "@/lib/site-pages";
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
  home?: HomeContent;
  legal: boolean;
};
function HomeEditor({
  initial,
  images,
}: {
  initial: HomeContent;
  images: string[];
}) {
  const ask = useConfirmation();
  const [slides, setSlides] = useState(() =>
    initial.slides.map((s, i) => ({ ...s, id: String(i) })),
  );
  function move(i: number, to: number) {
    const next = slides.slice();
    next.splice(to, 0, ...next.splice(i, 1));
    setSlides(next);
  }
  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h3>Üst vitrin (Hero slaytları)</h3>
        {slides.map((s, i) => (
          <section key={s.id} className="rounded-xl border p-4 space-y-3">
            <div className="line">
              <b>{i + 1}. slayt</b>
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
                  disabled={i === slides.length - 1}
                  onClick={() => move(i, i + 1)}
                >
                  Aşağı
                </button>
                <button
                  type="button"
                  className="tool"
                  disabled={slides.length <= 1}
                  onClick={async () => {
                    if (
                      await ask({
                        title: "Slayt kaldırılsın mı?",
                        message:
                          "Bu vitrin slaytı listeden kaldırılacak. Değişiklik kaydettiğinizde yayınlanacak.",
                        action: "Kaldır",
                      })
                    )
                      setSlides(slides.filter((x) => x.id !== s.id));
                  }}
                >
                  Sil
                </button>
              </div>
            </div>
            <div className="fields">
              <label>
                Üst etiket
                <input
                  name="slideTag"
                  defaultValue={s.tag}
                  required
                  maxLength={80}
                />
              </label>
              <label>
                Başlık (1. satır)
                <input
                  name={"slideTitle" + i}
                  defaultValue={s.title}
                  required
                  maxLength={120}
                />
              </label>
              <label>
                Vurgulu başlık (2. satır)
                <input
                  name={"slideAccent" + i}
                  defaultValue={s.accent}
                  required
                  maxLength={120}
                />
              </label>
              <label>
                Buton metni
                <input
                  name={"slideButton" + i}
                  defaultValue={s.button}
                  required
                  maxLength={60}
                />
              </label>
              <label>
                Site içi bağlantı
                <input
                  name={"slideHref" + i}
                  placeholder="/urunler"
                  defaultValue={s.href}
                  required
                  maxLength={300}
                />
              </label>
              <label>
                Görsel açıklaması (alt metin)
                <input
                  name={"slideAlt" + i}
                  defaultValue={s.alt}
                  required
                  maxLength={200}
                />
              </label>
              <label className="wide">
                Açıklama metni
                <textarea
                  name={"slideText" + i}
                  defaultValue={s.text}
                  required
                  rows={2}
                  maxLength={400}
                />
              </label>
              <ImagePicker
                label="Slayt görseli"
                name={"slideImage" + i}
                value={s.image}
                images={images}
              />
            </div>
          </section>
        ))}
        <button
          className="tool"
          type="button"
          disabled={slides.length >= 8}
          onClick={() =>
            setSlides([
              ...slides,
              {
                id: crypto.randomUUID(),
                tag: "Akasya Fırın",
                title: "Yeni lezzet,",
                accent: "taze sunum.",
                text: "Günlük taze çıkan ürünlerimizi keşfedin.",
                image: images[0] ?? "/images/products/simit/susamli-simit.webp",
                alt: "Akasya Unlu Mamulleri vitrin görseli",
                href: "/urunler",
                button: "Ürünleri incele",
              },
            ])
          }
        >
          + Slayt ekle
        </button>
      </div>

      <section className="rounded-xl border p-4 space-y-3">
        <h3>Bizim hikâyemiz</h3>
        <div className="fields">
          <label>
            Üst etiket
            <input
              name="storyTag"
              defaultValue={initial.storyTag}
              required
              maxLength={120}
            />
          </label>
          <label>
            Bölüm başlığı
            <input
              name="storyTitle"
              defaultValue={initial.storyTitle}
              required
              maxLength={120}
            />
          </label>
          <label>
            1. madde başlığı
            <input
              name="story1Title"
              defaultValue={initial.story1Title}
              required
              maxLength={120}
            />
          </label>
          <label>
            1. madde metni
            <textarea
              name="story1Text"
              defaultValue={initial.story1Text}
              required
              rows={2}
              maxLength={500}
            />
          </label>
          <label>
            2. madde başlığı
            <input
              name="story2Title"
              defaultValue={initial.story2Title}
              required
              maxLength={120}
            />
          </label>
          <label>
            2. madde metni
            <textarea
              name="story2Text"
              defaultValue={initial.story2Text}
              required
              rows={2}
              maxLength={500}
            />
          </label>
          <label>
            3. madde başlığı
            <input
              name="story3Title"
              defaultValue={initial.story3Title}
              required
              maxLength={120}
            />
          </label>
          <label>
            3. madde metni
            <textarea
              name="story3Text"
              defaultValue={initial.story3Text}
              required
              rows={2}
              maxLength={500}
            />
          </label>
          <label>
            4. madde başlığı
            <input
              name="story4Title"
              defaultValue={initial.story4Title}
              required
              maxLength={120}
            />
          </label>
          <label>
            4. madde metni
            <textarea
              name="story4Text"
              defaultValue={initial.story4Text}
              required
              rows={2}
              maxLength={500}
            />
          </label>
          <label>
            Alt bağlantı metni
            <input
              name="storyLinkLabel"
              defaultValue={initial.storyLinkLabel}
              required
              maxLength={120}
            />
          </label>
        </div>
      </section>

      <section className="rounded-xl border p-4 space-y-3">
        <h3>Bölüm başlıkları ve alt ziyaret bandı</h3>
        <div className="fields">
          <label>
            Kategoriler üst etiketi
            <input
              name="categoriesTag"
              defaultValue={initial.categoriesTag}
              required
              maxLength={120}
            />
          </label>
          <label>
            Kategoriler başlığı
            <input
              name="categoriesTitle"
              defaultValue={initial.categoriesTitle}
              required
              maxLength={120}
            />
          </label>
          <label>
            Öne çıkanlar üst etiketi
            <input
              name="featuredTag"
              defaultValue={initial.featuredTag}
              required
              maxLength={120}
            />
          </label>
          <label>
            Öne çıkanlar başlığı
            <input
              name="featuredTitle"
              defaultValue={initial.featuredTitle}
              required
              maxLength={120}
            />
          </label>
          <label>
            Öne çıkanlar bağlantı metni
            <input
              name="featuredLinkLabel"
              defaultValue={initial.featuredLinkLabel}
              required
              maxLength={120}
            />
          </label>
          <label>
            Mevsimlik seçki etiketi
            <input
              name="seasonalTag"
              defaultValue={initial.seasonalTag}
              required
              maxLength={120}
            />
          </label>
          <label>
            Mevsimlik seçki buton metni
            <input
              name="seasonalButton"
              defaultValue={initial.seasonalButton}
              required
              maxLength={120}
            />
          </label>
          <label>
            Ziyaret bandı üst etiketi
            <input
              name="visitTag"
              defaultValue={initial.visitTag}
              required
              maxLength={120}
            />
          </label>
          <label>
            Ziyaret bandı başlığı
            <input
              name="visitTitle"
              defaultValue={initial.visitTitle}
              required
              maxLength={120}
            />
          </label>
          <label>
            Ziyaret bandı buton metni
            <input
              name="visitButton"
              defaultValue={initial.visitButton}
              required
              maxLength={120}
            />
          </label>
          <label>
            Ziyaret bandı bağlantı metni
            <input
              name="visitLinkLabel"
              defaultValue={initial.visitLinkLabel}
              required
              maxLength={120}
            />
          </label>
        </div>
      </section>
    </div>
  );
}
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
            href={
              slug === "anasayfa" ? "/" : (page.legal ? "/yasal/" : "/") + slug
            }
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
        {slug === "anasayfa" && (
          <p className="hint">
            Duyuru şeridi Ayarlar’dan, ana sayfa kategorileri Kategoriler’den,
            öne çıkan ve mevsimlik ürünler Ürünler’den, alt banttaki adres ise
            İletişim sayfasından yönetilir.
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
            {slug === "anasayfa" && page.home ? (
              <HomeEditor initial={page.home} images={images} />
            ) : slug === "sss" ? (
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

"use client";
import { useState } from "react";
import { Picture } from "./Settings";
type Entry = {
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  live: boolean;
};
const posts: Entry[] = [
  {
    title: "Ekşi mayalı ekmek nasıl saklanır?",
    slug: "eksi-mayali-ekmek",
    excerpt:
      "Ekmeğinizi dilimleyip porsiyonlar halinde saklayarak kahvaltıda ihtiyacınız kadarını ısıtabilirsiniz. İşte fırından birkaç öneri.",
    content:
      "## İlk dilimden sonra\nEkmeği kesik yüzü aşağı gelecek şekilde ekmek tahtasına koyun.\n## Daha uzun süre saklamak için\n- Ekmeği dilimleyin.\n- Porsiyonlara ayırıp dondurun.",
    live: true,
  },
  {
    title: "Özel gün pastası seçerken",
    slug: "ozel-gun-pastasi",
    excerpt:
      "Kişi sayısı, teslim saati ve pasta yazısı için küçük bir sipariş rehberi.",
    content:
      "## Kaç kişilik pasta almalıyım?\nÜrün açıklamasındaki porsiyon bilgisine bakın. Pasta yazısını sipariş notuna ekleyin.",
    live: false,
  },
];
const pages: Entry[] = [
  [
    "Hakkımızda",
    "hakkimizda",
    "## Akasya Unlu Mamulleri\nHer sabah taze ekmek, simit ve börek hazırlıyoruz.",
  ],
  [
    "Şubemiz",
    "subemiz",
    "## Fırından teslim\nSiparişinizi şubemizden teslim alabilirsiniz.",
  ],
  [
    "İletişim",
    "iletisim",
    "## Bize ulaşın\nÜrünler ve özel siparişler için iletişim formunu kullanabilirsiniz.",
  ],
  [
    "Teslimat ve iade",
    "teslimat-iade",
    "## Teslimat seçenekleri\n- Şubeden teslim\n- Kurye ile teslimat",
  ],
  [
    "Sık sorulan sorular",
    "sss",
    "## Pasta yazısı ekleyebilir miyim?\nSipariş notuna istediğiniz yazıyı ekleyebilirsiniz.",
  ],
].map(([title, slug, content]) => ({
  title,
  slug,
  content,
  excerpt: "",
  live: true,
}));
const empty: Entry = {
  title: "",
  slug: "",
  content: "",
  excerpt: "",
  live: false,
};
function slugify(s: string) {
  return s
    .toLocaleLowerCase("tr")
    .replaceAll("ı", "i")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
export function Editor({ blog }: { blog: boolean }) {
  const [list, save] = useState(blog ? posts : pages),
    [index, pick] = useState(0),
    [draft, set] = useState(list[0]),
    [note, notify] = useState("");
  function choose(i: number) {
    pick(i);
    set(list[i] ?? empty);
    notify("");
  }
  const slug = draft.slug || slugify(draft.title);
  return (
    <>
      <article>
        <div className="line">
          <h2>{blog ? "Blog yazıları" : "İçerik sayfaları"}</h2>
          <button className="tool primary" onClick={() => choose(list.length)}>
            + Yeni {blog ? "yazı" : "sayfa"}
          </button>
        </div>
        {list.map((p, i) => (
          <div key={i} className="entry">
            <button
              className="grow text-left"
              aria-pressed={i === index}
              onClick={() => choose(i)}
            >
              <b>{p.title}</b>
              <small>
                /{blog ? "blog/" : ""}
                {p.slug}
              </small>
            </button>
            <span>{blog ? (i === 0 ? "Bugün" : "Dün") : ""}</span>
            <span className="badge">{p.live ? "Yayında" : "Taslak"}</span>
            <button onClick={() => choose(i)}>Düzenle</button>
            <button
              onClick={() => {
                const next = list.filter((_, j) => i !== j);
                save(next);
                pick(0);
                set(next[0] ?? empty);
                notify("Önizlemeden kaldırıldı.");
              }}
            >
              Sil
            </button>
          </div>
        ))}
      </article>
      <article key={index}>
        <h2>{index === list.length ? "Yeni içerik" : draft.title}</h2>
        <div className="fields">
          <label>
            Başlık *
            <input
              value={draft.title}
              onChange={(e) => set({ ...draft, title: e.target.value })}
            />
          </label>
          <label>
            Adres (slug)
            <input
              value={draft.slug}
              placeholder={slug || "Başlıktan oluşturulur"}
              onChange={(e) => set({ ...draft, slug: slugify(e.target.value) })}
            />
          </label>
          {blog && (
            <label className="wide">
              Özet · {draft.excerpt.length} / 170 karakter
              <textarea
                value={draft.excerpt}
                onChange={(e) => set({ ...draft, excerpt: e.target.value })}
              />
            </label>
          )}
          <label className="wide">
            İçerik *
            <small>
              Markdown · ## Başlık, **kalın**, - liste, [metin](/yol)
            </small>
            <textarea
              rows={10}
              value={draft.content}
              onChange={(e) => set({ ...draft, content: e.target.value })}
            />
          </label>
          {blog && <Picture label="Kapak fotoğrafı" />}
          <label>
            <input
              type="checkbox"
              checked={draft.live}
              onChange={(e) => set({ ...draft, live: e.target.checked })}
            />{" "}
            Yayında
          </label>
        </div>
        {blog && (
          <div className="my-4 rounded-xl bg-cream p-4">
            <b>SEO kontrolü</b>
            {[
              [
                draft.title.length > 0 && draft.title.length <= 60,
                "Başlık 60 karakteri aşmıyor",
              ],
              [
                draft.excerpt.length >= 110 && draft.excerpt.length <= 170,
                "Özet 110–170 karakter",
              ],
              [draft.content.includes("## "), "Ara başlık var"],
              [slug, "Sayfa adresi hazır"],
            ].map(([ok, text]) => (
              <p key={String(text)}>
                {ok ? "✓" : "○"} {text}
              </p>
            ))}
          </div>
        )}
        <button
          className="tool primary"
          disabled={!slug || !draft.title.trim() || !draft.content.trim()}
          onClick={() => {
            const next = [...list];
            next[index] = { ...draft, slug };
            save(next);
            notify("Yalnızca bu önizlemede kaydedildi.");
          }}
        >
          Önizlemeye kaydet
        </button>
        <p role="status">{note}</p>
      </article>
    </>
  );
}
type Message = {
  id: string;
  name: string;
  body: string;
  read: boolean;
  date: string;
  source: string;
};
const sources = [
  "Site formu",
  "Toptan",
  "WhatsApp",
  "Instagram",
  "E-posta",
  "Canlı sohbet",
  "Facebook",
];
const examples = [
  "Yarın saat 10.00 için pasta ayırabilir miyim?",
  "Toplantı için 60 adet poğaça siparişi verebilir miyiz?",
  "Şubeden teslim saatimi değiştirebilir miyim?",
  "Fıstıklı pasta kaç kişilik?",
  "Siparişimin faturasını alabilir miyim?",
  "Bugün ekşi mayalı ekmek var mı?",
  "Pazar günü açık mısınız?",
].map((body, i) => ({
  body,
  id: String(i),
  source: sources[i],
  name: [
    "Ada K.",
    "Ofis Ekibi",
    "Can T.",
    "Elif S.",
    "Efe D.",
    "Ada K.",
    "Deniz B.",
  ][i],
  read: i > 1,
  date: "Bugün 10:0" + i,
}));
export function Inbox({ messages }: { messages: Message[] }) {
  const [demo, toggle] = useState(!messages.length),
    [q, set] = useState(""),
    [source, filter] = useState(""),
    [unread, only] = useState(false),
    [id, select] = useState(""),
    [replies, update] = useState<Record<string, string>>({}),
    [closed, close] = useState<string[]>([]);
  const data = demo ? examples : messages,
    rows = data.filter(
      (m) =>
        (!source || m.source === source) &&
        (!unread || !m.read) &&
        (m.name + " " + m.body)
          .toLocaleLowerCase("tr")
          .includes(q.toLocaleLowerCase("tr")),
    ),
    current = rows.find((m) => m.id === id) ?? rows[0];
  return (
    <>
      <div className="tools">
        <button
          className="tool"
          aria-pressed={!demo}
          onClick={() => toggle(false)}
        >
          Gelen kutusu ({messages.length})
        </button>
        <button
          className="tool"
          aria-pressed={demo}
          onClick={() => toggle(true)}
        >
          Örnek konuşmalar
        </button>
      </div>
      <article>
        <input
          type="search"
          placeholder="Kişi veya mesajda ara"
          aria-label="Mesaj ara"
          value={q}
          onChange={(e) => set(e.target.value)}
        />
        <div className="tools my-3">
          <button
            className="tool"
            onClick={() => {
              only(false);
              filter("");
              set("");
            }}
          >
            Tümü {data.length}
          </button>
          <button
            className="tool"
            aria-pressed={unread}
            onClick={() => only(!unread)}
          >
            Okunmamış {data.filter((m) => !m.read).length}
          </button>
          {sources.map((s) => (
            <button
              className="tool"
              key={s}
              aria-pressed={source === s}
              onClick={() => filter(source === s ? "" : s)}
            >
              {s}
            </button>
          ))}
        </div>
        {current ? (
          <div className="inbox">
            <div>
              {rows.map((m) => (
                <button
                  className="thread"
                  aria-pressed={m.id === current.id}
                  key={m.id}
                  onClick={() => select(m.id)}
                >
                  {!m.read && "● "}
                  <b>{m.name}</b>
                  <small>
                    {m.source} · {m.date}
                  </small>
                  {m.body}
                </button>
              ))}
            </div>
            <div key={current.id}>
              <h2>{current.name}</h2>
              <small>
                {current.source} · {current.date}
              </small>
              <p className="bg-cream rounded-xl p-4 my-3">{current.body}</p>
              {demo &&
                data
                  .filter((m) => m.name === current.name && m !== current)
                  .map((m) => (
                    <button
                      className="underline"
                      key={m.id}
                      onClick={() => {
                        filter("");
                        only(false);
                        set("");
                        select(m.id);
                      }}
                    >
                      Diğer mesajı · {m.body}
                    </button>
                  ))}
              <label>
                Yanıt taslağı
                <textarea
                  rows={4}
                  value={replies[current.id] ?? ""}
                  onChange={(e) =>
                    update({ ...replies, [current.id]: e.target.value })
                  }
                />
              </label>
              <div className="tools">
                {[
                  "Sipariş numaranızı paylaşabilir misiniz?",
                  "Saat kaçta teslim almak istersiniz?",
                ].map((t) => (
                  <button
                    className="tool"
                    key={t}
                    onClick={() => update({ ...replies, [current.id]: t })}
                  >
                    {t}
                  </button>
                ))}
                <button className="tool primary" disabled>
                  {current.source === "Site formu"
                    ? "E-postayla yanıtla"
                    : "Gönder"}
                </button>
                <button
                  className="tool"
                  onClick={() =>
                    close(
                      closed.includes(current.id)
                        ? closed.filter((x) => x !== current.id)
                        : [...closed, current.id],
                    )
                  }
                >
                  {closed.includes(current.id)
                    ? "Yeniden aç"
                    : "Çözüldü işaretle"}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <p>Bu görünümde mesaj yok.</p>
        )}
      </article>
    </>
  );
}

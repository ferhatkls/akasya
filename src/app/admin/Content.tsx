"use client";
import { useState, useTransition } from "react";
import { articles, questions } from "@/lib/storeContent";
import {
  deleteMessage,
  replyAdminMessage,
  setMessageRead,
} from "./message-actions";
import { Picture } from "./Settings";
type Entry = {
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  live: boolean;
};
const posts: Entry[] = [
  ...articles.map(({ title, slug, excerpt, sections }) => ({
    title,
    slug,
    excerpt,
    live: true,
    content: sections
      .map(([heading, text]) => "## " + heading + "\n" + text)
      .join("\n\n"),
  })),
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
    "## Şubemiz\nBengiler Mahallesi, Cumhuriyet Caddesi, Niksar.",
  ],
  [
    "İletişim",
    "iletisim",
    "## Bize ulaşın\nÜrünler ve özel siparişler için iletişim formunu kullanabilirsiniz.",
  ],
  [
    "Teslimat ve iade",
    "teslimat-iade",
    "## Teslimat\nOnline siparişlerde yalnızca DHL Kargo ile adrese teslimat yapılır.",
  ],
  [
    "Sık sorulan sorular",
    "sss",
    questions.map(([q, a]) => "## " + q + "\n" + a).join("\n\n"),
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
  email: string;
  phone: string;
  subject: string;
  body: string;
  read: boolean;
  hasAccount: boolean;
  date: string;
  replies: {
    id: string;
    sender: string;
    body: string;
    date: string;
  }[];
};
const quickReplies = [
  "Sipariş numaranızı paylaşabilir misiniz?",
  "Saat kaçta teslim almak istersiniz?",
  "Talebiniz alındı, en kısa sürede dönüş yapacağız.",
];
export function Inbox({ messages }: { messages: Message[] }) {
  const [q, set] = useState(""),
    [filter, setFilter] = useState<"all" | "unread" | "read">("all"),
    [id, select] = useState(""),
    [drafts, setDrafts] = useState<Record<string, string>>({}),
    [note, notify] = useState(""),
    [busy, start] = useTransition();
  const unreadCount = messages.filter((m) => !m.read).length,
    readCount = messages.length - unreadCount;
  const rows = messages.filter(
    (m) =>
      (filter === "all" || (filter === "unread" ? !m.read : m.read)) &&
      [
        m.name,
        m.email,
        m.phone,
        m.subject,
        m.body,
        ...m.replies.map((r) => r.body),
      ]
        .join(" ")
        .toLocaleLowerCase("tr")
        .includes(q.toLocaleLowerCase("tr").trim()),
  );
  const current = rows.find((m) => m.id === id) ?? rows[0];
  const draft = current ? (drafts[current.id] ?? "") : "";

  function mark(messageId: string, read: boolean, feedback?: string) {
    start(async () => {
      const error = await setMessageRead(messageId, read);
      if (error) notify(error);
      else if (feedback) notify(feedback);
    });
  }

  function openMessage(m: Message) {
    select(m.id);
    notify("");
    if (!m.read) mark(m.id, true);
  }

  function sendReply(e: React.FormEvent) {
    e.preventDefault();
    if (!current || !draft.trim()) return;
    const targetId = current.id,
      text = draft;
    start(async () => {
      const error = await replyAdminMessage(targetId, text);
      if (error) {
        notify(error);
      } else {
        setDrafts((prev) => ({ ...prev, [targetId]: "" }));
        notify("Yanıt gönderildi.");
      }
    });
  }

  function remove(messageId: string) {
    if (!confirm("Bu mesajı ve tüm yanıtlarını silmek istiyor musunuz?"))
      return;
    start(async () => {
      const error = await deleteMessage(messageId);
      notify(error || "Mesaj silindi.");
      if (!error && id === messageId) select("");
    });
  }

  return (
    <article>
      <input
        type="search"
        placeholder="Kişi, konu veya mesajda ara"
        aria-label="Mesaj ara"
        value={q}
        onChange={(e) => set(e.target.value)}
      />
      <div className="tools my-3">
        <button
          type="button"
          className="tool"
          aria-pressed={filter === "all"}
          onClick={() => {
            setFilter("all");
            set("");
          }}
        >
          Tümü {messages.length}
        </button>
        <button
          type="button"
          className="tool"
          aria-pressed={filter === "unread"}
          onClick={() => setFilter("unread")}
        >
          Okunmamış {unreadCount}
        </button>
        <button
          type="button"
          className="tool"
          aria-pressed={filter === "read"}
          onClick={() => setFilter("read")}
        >
          Okundu {readCount}
        </button>
      </div>
      {note && (
        <p role="status" className="mb-3 text-sm">
          {note}
        </p>
      )}
      {current ? (
        <div className="inbox">
          <div>
            {rows.map((m) => {
              const lastBody = m.replies[m.replies.length - 1]?.body ?? m.body;
              return (
                <button
                  type="button"
                  className="thread"
                  aria-pressed={m.id === current.id}
                  key={m.id}
                  onClick={() => openMessage(m)}
                >
                  {!m.read && "● "}
                  <b>{m.name}</b>
                  <small>
                    {[
                      m.subject,
                      m.hasAccount ? "Üye" : "Misafir",
                      m.replies.length ? m.replies.length + " yanıt" : "",
                      m.date,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </small>
                  <span className="line-clamp-2">{lastBody}</span>
                </button>
              );
            })}
          </div>
          <div key={current.id}>
            <div className="line">
              <h2>{current.name}</h2>
              <div className="flex gap-2">
                <span className="badge">
                  {current.hasAccount ? "Üye" : "Misafir"}
                </span>
                <span className="badge">
                  {current.read ? "Okundu" : "Okunmamış"}
                </span>
              </div>
            </div>
            <small>
              {[current.subject, current.email, current.phone, current.date]
                .filter(Boolean)
                .join(" · ")}
            </small>

            <div className="space-y-3 my-4">
              <div className="bg-cream rounded-xl p-4">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <b>{current.name}</b>
                  <small>{current.date}</small>
                </div>
                <p className="whitespace-pre-line">{current.body}</p>
              </div>

              {current.replies.map((r) => {
                const isAdmin = r.sender === "admin";
                return (
                  <div
                    key={r.id}
                    className="rounded-xl p-4"
                    style={{
                      background: isAdmin ? "#e7f0e6" : "#f6f1ea",
                      marginLeft: isAdmin ? "20px" : "0",
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <b>{isAdmin ? "Akasya (Yönetici)" : current.name}</b>
                      <small>{r.date}</small>
                    </div>
                    <p className="whitespace-pre-line">{r.body}</p>
                  </div>
                );
              })}
            </div>

            <form onSubmit={sendReply} className="space-y-3">
              <label>
                Yanıt yaz
                <textarea
                  rows={3}
                  maxLength={3000}
                  required
                  value={draft}
                  placeholder="Müşteriye yanıtınızı yazın…"
                  onChange={(e) =>
                    setDrafts((prev) => ({
                      ...prev,
                      [current.id]: e.target.value,
                    }))
                  }
                />
              </label>
              <div className="tools">
                {quickReplies.map((t) => (
                  <button
                    type="button"
                    className="tool"
                    key={t}
                    onClick={() =>
                      setDrafts((prev) => ({ ...prev, [current.id]: t }))
                    }
                  >
                    {t}
                  </button>
                ))}
              </div>
              <small>
                {current.hasAccount
                  ? "Gönderilen yanıt müşterinin Hesabım › Mesajlarım bölümünde anında görünür."
                  : "Misafir mesajı · Yanıt panele kaydedilir (üye hesabı olmadığından site içi hesap ekranında gösterilmez)."}
              </small>
              <div className="tools">
                <button
                  type="submit"
                  className="tool primary"
                  disabled={busy || !draft.trim()}
                >
                  {busy ? "Gönderiliyor…" : "Yanıt gönder"}
                </button>
                <button
                  type="button"
                  className="tool"
                  disabled={busy}
                  onClick={() =>
                    mark(
                      current.id,
                      !current.read,
                      current.read
                        ? "Okunmadı olarak işaretlendi."
                        : "Okundu olarak işaretlendi.",
                    )
                  }
                >
                  {current.read ? "Okunmadı işaretle" : "Okundu işaretle"}
                </button>
                <button
                  type="button"
                  className="tool text-red-800"
                  disabled={busy}
                  onClick={() => remove(current.id)}
                >
                  Sil
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : (
        <p>
          {messages.length
            ? "Bu görünümde mesaj yok."
            : "Henüz site üzerinden gönderilmiş mesaj yok."}
        </p>
      )}
    </article>
  );
}

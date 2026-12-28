"use client";
import { useActionState, useState, useTransition } from "react";
import {
  createCustomerMessage,
  markCustomerMessageRead,
  replyCustomerMessage,
} from "@/app/actions/message";

export type ThreadItem = {
  id: string;
  subject: string;
  body: string;
  date: string;
  customerRead: boolean;
  replies: {
    id: string;
    sender: string;
    body: string;
    date: string;
  }[];
};

function ThreadCard({
  thread,
  defaultOpen,
}: {
  thread: ThreadItem;
  defaultOpen: boolean;
}) {
  const [reply, setReply] = useState(""),
    [status, setStatus] = useState(""),
    [busy, start] = useTransition();
  const lastSender = thread.replies[thread.replies.length - 1]?.sender;
  const badge = !thread.customerRead
    ? "Yeni yanıt"
    : lastSender === "admin"
      ? "Yanıtlandı"
      : "Gönderildi";

  function handleToggle(open: boolean) {
    if (open && !thread.customerRead) {
      start(async () => {
        await markCustomerMessageRead(thread.id);
      });
    }
  }

  function handleReply(e: React.FormEvent) {
    e.preventDefault();
    if (!reply.trim()) return;
    start(async () => {
      const error = await replyCustomerMessage(thread.id, reply);
      if (error) {
        setStatus(error);
      } else {
        setReply("");
        setStatus("Yanıtınız gönderildi.");
      }
    });
  }

  return (
    <details
      className="box"
      open={defaultOpen}
      onToggle={(e) => handleToggle(e.currentTarget.open)}
    >
      <summary className="cursor-pointer font-medium flex flex-wrap items-center justify-between gap-2">
        <span>
          {thread.subject || "Genel Bilgi"} · <span className="font-normal text-[#755d51]">{thread.date}</span>
        </span>
        <span
          className="rounded-full px-3 py-0.5 text-xs font-medium"
          style={{
            background: !thread.customerRead
              ? "#dbe5bf"
              : lastSender === "admin"
                ? "#e7f0e6"
                : "#f3ede4",
            color: "#233e30",
          }}
        >
          {badge}
        </span>
      </summary>

      <div className="space-y-3 mt-4">
        <div className="rounded-xl bg-[#f6efe5] p-3.5">
          <div className="flex items-center justify-between gap-2 mb-1">
            <b>Siz</b>
            <small>{thread.date}</small>
          </div>
          <p className="whitespace-pre-line">{thread.body}</p>
        </div>

        {thread.replies.map((r) => {
          const isAdmin = r.sender === "admin";
          return (
            <div
              key={r.id}
              className="rounded-xl p-3.5"
              style={{
                background: isAdmin ? "#e7f0e6" : "#f6efe5",
                marginLeft: isAdmin ? "16px" : "0",
              }}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <b>{isAdmin ? "Akasya Unlu Mamulleri" : "Siz"}</b>
                <small>{r.date}</small>
              </div>
              <p className="whitespace-pre-line">{r.body}</p>
            </div>
          );
        })}
      </div>

      <form onSubmit={handleReply} className="space-y-3 mt-4 pt-4 border-t border-[#eee4da]">
        <label>
          Yanıt yaz
          <textarea
            rows={2}
            maxLength={3000}
            required
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            placeholder="Mesajınızı yazın…"
          />
        </label>
        <div className="flex items-center gap-3 flex-wrap">
          <button type="submit" className="cta" disabled={busy || !reply.trim()}>
            {busy ? "Gönderiliyor…" : "Yanıt gönder"}
          </button>
          {!thread.customerRead && (
            <button
              type="button"
              className="pill"
              disabled={busy}
              onClick={() => handleToggle(true)}
            >
              Okundu işaretle
            </button>
          )}
          {status && <span role="status">{status}</span>}
        </div>
      </form>
    </details>
  );
}

export function CustomerMessages({ messages }: { messages: ThreadItem[] }) {
  const [msg, action, busy] = useActionState(createCustomerMessage, "");
  return (
    <>
      <div className="box">
        <h3>Yeni mesaj</h3>
        <form action={action} className="space-y-4 mt-3">
          <label>
            Konu
            <select name="subject" defaultValue="Genel Bilgi">
              <option>Genel Bilgi</option>
              <option>Sipariş Hakkında</option>
              <option>Kurumsal / Toplu Sipariş</option>
              <option>Görüş ve Öneri</option>
            </select>
          </label>
          <label>
            Mesajınız
            <textarea
              name="body"
              rows={3}
              required
              maxLength={3000}
              placeholder="Sorunuzu veya talebinizi yazın…"
            />
          </label>
          <div className="flex items-center gap-3 flex-wrap">
            <button type="submit" className="cta" disabled={busy}>
              {busy ? "Gönderiliyor…" : "Mesaj gönder"}
            </button>
            {msg && <span role="status">{msg}</span>}
          </div>
        </form>
      </div>

      {messages.length ? (
        messages.map((m, i) => (
          <ThreadCard
            key={m.id}
            thread={m}
            defaultOpen={i === 0 || !m.customerRead}
          />
        ))
      ) : (
        <div className="box text-center">
          <p>Henüz gönderilmiş mesajınız yok.</p>
        </div>
      )}
    </>
  );
}

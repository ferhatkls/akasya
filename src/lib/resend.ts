import "server-only";

const address = /^[^\s,;<>@]+@[^\s,;<>@]+\.[^\s,;<>@]+$/;
function config() {
  const key = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  const to = process.env.RESEND_TEST_EMAIL?.trim();
  if (
    process.env.NODE_ENV !== "development" ||
    !key?.startsWith("re_") ||
    !from ||
    !address.test(from) ||
    !to ||
    !address.test(to)
  )
    return null;
  return { key, from, to };
}
export function mailReady() {
  return !!config();
}
type Mail = {
  subject: string;
  title: string;
  paragraphs: string[];
  link?: { title: string; url: string };
};
export const testMail: Mail = {
  subject: "Akasya · Resend bağlantı testi",
  title: "Merhaba Akasya!",
  paragraphs: [
    "Bu e-posta Akasya Unlu Mamulleri yönetim panelinden gönderildi.",
    "Bu mesajı görüyorsanız Resend üzerinden gönderim ve test adresinize teslimat başarıyla tamamlandı.",
  ],
};
function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
export async function sendTestMail(mail: Mail, id: string) {
  const settings = config();
  if (!settings) return "Resend test ayarları eksik veya gönderim kapalı.";
  const text = [
    "Akasya Unlu Mamulleri",
    mail.title,
    ...mail.paragraphs,
    mail.link ? mail.link.title + " · " + mail.link.url : "",
    "Geliştirme ortamı · Bu ileti yalnızca test adresine gönderildi.",
  ]
    .filter(Boolean)
    .join("\n\n");
  const html = `<!doctype html><html lang="tr"><body style="margin:0;background:#faf4e9;color:#233e30;font:16px/1.6 Arial,sans-serif;padding:28px 12px"><div style="max-width:540px;margin:auto;background:#fffdf8;border:1px solid #e6d9cb;border-radius:18px;overflow:hidden"><div style="background:#233e30;color:#fff8e9;text-align:center;padding:22px"><strong style="font:italic bold 36px Georgia,serif">Akasya</strong><br><span style="font-size:11px;letter-spacing:3px">UNLU MAMULLERİ</span></div><div style="padding:26px"><h1 style="font: bold 26px Georgia,serif;margin:0 0 16px">${escapeHtml(mail.title)}</h1>${mail.paragraphs.map((p) => "<p>" + escapeHtml(p).replaceAll("\n", "<br>") + "</p>").join("")}${mail.link ? `<a style="display:inline-block;background:#233e30;color:white;text-decoration:none;border-radius:24px;padding:10px 20px" href="${escapeHtml(mail.link.url)}">${escapeHtml(mail.link.title)}</a>` : ""}<p style="font-size:12px;color:#796456;border-top:1px solid #e6d9cb;padding-top:16px;margin-top:26px">Geliştirme ortamı · Bu ileti yalnızca test adresine gönderildi.</p></div></div></body></html>`;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10000),
      headers: {
        Authorization: "Bearer " + settings.key,
        "Content-Type": "application/json",
        "Idempotency-Key": id,
      },
      body: JSON.stringify({
        from: "Akasya Unlu Mamulleri <" + settings.from + ">",
        to: [settings.to],
        subject: mail.subject,
        html,
        text,
      }),
    });
    const data = await response.json();
    if (response.ok && data.id) return "";
    if (response.status === 403)
      return "Resend gönderimi reddetti. Anahtarın gönderim iznini ve test adresini kontrol edin.";
    if (response.status === 429) return "Resend gönderim sınırına ulaşıldı.";
    return "Resend gönderimi kabul etmedi (" + response.status + ").";
  } catch {
    return "Resend yanıtı alınamadı. Tekrar denemeden önce Resend panelini kontrol edin.";
  }
}

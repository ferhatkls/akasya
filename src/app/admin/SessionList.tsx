import { adminEmail, adminSessions, revokeOtherSession } from "@/lib/admin";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

async function revoke(form: FormData) {
  "use server";
  if ((await headers()).get("origin") !== "http://localhost:3188")
    throw Error("Yerel erişim gerekli.");
  await revokeOtherSession(String(form.get("session") ?? ""));
  revalidatePath("/admin/guvenlik");
}

const date = new Intl.DateTimeFormat("tr-TR", {
  dateStyle: "short",
  timeStyle: "medium",
  timeZone: "Europe/Istanbul",
});
export default async function SessionList() {
  const sessions = await adminSessions();
  return (
    <article>
      <h2>Aktif oturumlar</h2>
      <p>{adminEmail} · Türkiye saati</p>
      {sessions.map((s) => (
        <div className="entry" key={s.id}>
          <div className="grow">
            <b>{date.format(s.createdAt)} tarihinde açıldı</b>
            <small>Oturum bitişi {date.format(s.expiresAt)}</small>
          </div>
          {s.current ? (
            <span className="badge">Bu oturum</span>
          ) : (
            <form action={revoke}>
              <input type="hidden" name="session" value={s.id} />
              <button className="tool">Oturumu kapat</button>
            </form>
          )}
        </div>
      ))}
    </article>
  );
}

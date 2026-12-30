"use client";
import { useConfirmation } from "@/components/ui/NoticeProvider";
import { emailRequest } from "@/app/actions/email";
import { useActionState } from "react";
import { secureAccount, editCustomer } from "@/app/actions/customer";
type Location = {
  id: string;
  title: string;
  city: string;
  district: string;
  details: string;
};
export function AccountForm({
  profile,
  address,
}: {
  profile?: { name: string; email: string; phone: string | null };
  address?: Location;
}) {
  const ask = useConfirmation();
  const [msg, action, busy] = useActionState(editCustomer, "");
  return (
    <form action={action} className="space-y-4 mt-4">
      {profile ? (
        <>
          <label>
            Ad soyad
            <input
              name="name"
              defaultValue={profile.name}
              required
              minLength={2}
              maxLength={100}
            />
          </label>
          <label>
            E-posta adresi
            <input value={profile.email} disabled />
          </label>
          <label>
            Telefon
            <input
              name="phone"
              type="tel"
              defaultValue={profile.phone ?? ""}
              placeholder="05XX XXX XX XX"
            />
          </label>
        </>
      ) : (
        <>
          <input type="hidden" name="id" value={address?.id ?? ""} />
          <label>
            Adres başlığı
            <input
              name="title"
              required
              placeholder="Ev, iş…"
              defaultValue={address?.title}
            />
          </label>
          <div className="grid gap-4 md:grid-cols-2">
            <label>
              İl
              <input name="city" required defaultValue={address?.city} />
            </label>
            <label>
              İlçe
              <input
                name="district"
                required
                defaultValue={address?.district}
              />
            </label>
          </div>
          <label>
            Açık adres
            <textarea
              rows={3}
              required
              name="details"
              maxLength={400}
              defaultValue={address?.details}
            />
          </label>
        </>
      )}
      <div className="flex gap-3 flex-wrap items-center">
        <button
          disabled={busy}
          name="mode"
          value={profile ? "profile" : "address"}
          className="cta"
        >
          {busy ? "İşleniyor…" : "Kaydet"}
        </button>
        {address && (
          <button
            name="mode"
            value="delete"
            disabled={busy}
            formNoValidate
            onClick={async (e) => {
              e.preventDefault();
              const button = e.currentTarget;
              if (
                await ask({
                  title: "Adres silinsin mi?",
                  message:
                    "“" +
                    address.title +
                    "” kayıtlı adreslerinizden kaldırılacak.",
                  action: "Adresi sil",
                })
              )
                button.form?.requestSubmit(button);
            }}
            className="underline"
          >
            Adresi sil
          </button>
        )}
        <span role="status">{msg}</span>
      </div>
    </form>
  );
}

export function SecurityForms({
  count,
  email,
  sandbox,
  verified,
}: {
  count: number;
  email: string;
  sandbox: boolean;
  verified: boolean;
}) {
  const [info, send, sending] = useActionState(emailRequest, "");
  const [message, action, pending] = useActionState(secureAccount, "");
  return (
    <div className="space-y-5">
      <div className="box space-y-3">
        <h3>E-posta adresi</h3>
        <p className="break-all">
          {email} ·{" "}
          {sandbox
            ? "Test kutusundan onaylandı"
            : verified
              ? "Doğrulandı"
              : "Doğrulanmadı"}
        </p>
        {!verified && !sandbox && (
          <form action={send}>
            <input type="hidden" name="mode" value="verify" />
            <button disabled={sending} className="underline">
              Doğrulama bağlantısı gönder
            </button>
          </form>
        )}
        <details>
          <summary className="cursor-pointer font-medium">
            E-posta adresini değiştir
          </summary>
          <form className="space-y-4 mt-3" action={send}>
            <input type="hidden" name="mode" value="change" />
            <label className="block">
              Yeni e-posta
              <input required type="email" name="email" autoComplete="email" />
            </label>
            <label className="block">
              Mevcut şifre
              <input
                required
                type="password"
                name="current"
                autoComplete="current-password"
              />
            </label>
            <small>
              Yeni adres doğrulanana kadar mevcut adresiniz geçerli kalır.
            </small>
            <button className="cta" disabled={sending}>
              Yeni adresi doğrula
            </button>
          </form>
        </details>
        <p role="status">{sending ? "Gönderiliyor…" : info}</p>
      </div>
      <div className="box">
        <h3>Şifre değiştir</h3>
        <p className="mt-2 text-sm">
          En az 8 karakter kullanın. Şifrenizi değiştirdiğinizde diğer
          cihazlardaki oturumlarınız kapanır.
        </p>
        <form action={action} className="space-y-4 mt-4">
          <input type="hidden" name="mode" value="password" />
          <label className="block">
            Mevcut şifre
            <input
              name="current"
              required
              type="password"
              autoComplete="current-password"
            />
          </label>
          <label className="block">
            Yeni şifre
            <input
              name="newPassword"
              minLength={8}
              required
              type="password"
              autoComplete="new-password"
            />
          </label>
          <label className="block">
            Yeni şifre tekrarı
            <input
              name="confirmPassword"
              minLength={8}
              required
              type="password"
              autoComplete="new-password"
            />
          </label>
          <button className="cta" disabled={pending}>
            Şifreyi değiştir
          </button>
        </form>
      </div>
      <p role="status" className="font-medium empty:hidden">
        {pending ? "İşleminiz sürüyor…" : message}
      </p>
      <div className="box">
        <h3>Diğer oturumlar</h3>
        <p className="mt-2 text-sm">
          {count
            ? count +
              " başka oturum açık. Bu tarayıcıda oturumunuz açık kalacak."
            : "Bu tarayıcı dışında açık oturumunuz yok."}
        </p>
        {count > 0 && (
          <form action={action} className="mt-4">
            <input type="hidden" name="mode" value="logoutOthers" />
            <button className="underline" disabled={pending}>
              Diğer oturumları kapat
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

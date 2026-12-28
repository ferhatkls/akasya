"use client";
import { useActionState } from "react";
import { editCustomer } from "@/app/actions/customer";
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
            onClick={(e) => {
              if (!confirm("Bu adresi kaldırmak istiyor musunuz?"))
                e.preventDefault();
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

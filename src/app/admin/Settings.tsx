"use client";
import { useState } from "react";
import { services, SETTING_GROUPS, type Field } from "./fields";
import Table from "./Table";
const defaults: Record<string, string> = {
  store_name: "Akasya Unlu Mamulleri",
  store_tagline: "Her gün fırından taze",
  theme_color: "#3b2418",
  announcement: "Kargo ücretini sepetinizde görebilirsiniz.",
  store_hours: "07:00 – 20:00",
  home_story_title: "Fırınımızın hikâyesi",
  home_story_text:
    "Sabahın ilk saatlerinde hazırlanan ekmeklerimizle güne başlıyoruz.",
  mail_confirm_subject: "{{siparis_no}} numaralı siparişinizi aldık",
  mail_confirm_body:
    "Merhaba {{ad}}, siparişiniz alındı.\n{{urunler}}\nToplam {{toplam}}",
  mail_status_subject: "Siparişiniz {{durum}}",
  mail_status_body:
    "Merhaba {{ad}}, {{siparis_no}} numaralı siparişinizin durumu değişti. {{takip_linki}}",
  quick_replies:
    "Sipariş numaranızı paylaşabilir misiniz?\nSaat kaçta teslim almak istersiniz?",
  maintenance_message: "Kısa bir bakımın ardından tekrar buradayız.",
  seo_title: "Akasya Unlu Mamulleri",
  preorder_note: "Özel gün pastaları için önceden sipariş verin.",
};
export function Picture({ label }: { label: string }) {
  const [image, set] = useState("");
  return (
    <div className="wide">
      <label>
        {label}
        <input type="url" placeholder="https://…" />
      </label>
      <input
        type="file"
        aria-label={label + " seç"}
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => {
          const f = e.target.files?.[0];
          set("");
          if (f) {
            const reader = new FileReader();
            reader.onload = () => set(String(reader.result));
            reader.readAsDataURL(f);
          }
        }}
      />
      {image && (
        <img
          alt="Yerel görsel önizlemesi"
          className="h-32 rounded-lg"
          src={image}
        />
      )}
    </div>
  );
}
function Input({ field: f }: { field: Field }) {
  const v = defaults[f.key],
    secret = f.secret || f.key.includes("token");
  return (
    <div className={["textarea", "image"].includes(f.type ?? "") ? "wide" : ""}>
      {f.type === "image" ? (
        <Picture label={f.label} />
      ) : (
        <label>
          {f.type === "bool" && <input type="checkbox" />} {f.label}
          {f.type === "bool" ? null : f.type === "select" ? (
            <select>
              {f.options?.map(([val, label]) => (
                <option value={val} key={val}>
                  {label}
                </option>
              ))}
            </select>
          ) : f.type === "textarea" ? (
            <textarea rows={3} defaultValue={v} />
          ) : (
            <input
              autoComplete="off"
              disabled={secret}
              placeholder={secret ? "Bağlantı sonrası girilebilir" : f.label}
              type={
                secret
                  ? "password"
                  : f.type === "money"
                    ? "number"
                    : (f.type ?? "text")
              }
              step={f.type === "money" ? "0.01" : undefined}
              defaultValue={v}
            />
          )}
        </label>
      )}
      {f.hint && <small>{f.hint}</small>}
    </div>
  );
}
export function Settings({ integration }: { integration: boolean }) {
  const list = integration ? services : SETTING_GROUPS;
  return (
    <>
      <div className="tools">
        {list.map((g, i) => (
          <a className="tool" key={g.title} href={"#group" + i}>
            {g.title}
          </a>
        ))}
      </div>
      {list.map((g, i) => (
        <article key={g.title} id={"group" + i}>
          <div className="line">
            <h2>{g.title}</h2>
            {integration && <span className="badge">Bağlı değil</span>}
          </div>
          <div className="fields">
            {g.fields.map((f) => (
              <Input key={f.key} field={f} />
            ))}
          </div>
        </article>
      ))}
      <div className="tools">
        <button disabled className="tool primary">
          {integration ? "Entegrasyonları kaydet" : "Tüm ayarları kaydet"}
        </button>
        {integration && (
          <button className="tool" disabled>
            Deneme e-postası gönder
          </button>
        )}
      </div>
    </>
  );
}
const logs = [
  ["10:45", "Mağaza sorumlusu", "Stok güncelledi", "Simit", "192.0.2.1"],
  [
    "10:12",
    "Üretim sorumlusu",
    "Sipariş durumunu değiştirdi",
    "Hazırlanıyor",
    "192.0.2.2",
  ],
  ["09:20", "Editör", "Blog yazısı kaydetti", "Ekşi maya", "192.0.2.3"],
  ["09:05", "Yönetici", "Ayarları kaydetti", "Mağaza bilgileri", "192.0.2.1"],
  ["08:59", "Yönetici", "Giriş yaptı", "Yönetim paneli", "192.0.2.1"],
];
export function Logs() {
  const [q, set] = useState("");
  const rows = logs.filter((r) =>
    r.join(" ").toLocaleLowerCase("tr").includes(q.toLocaleLowerCase("tr")),
  );
  return (
    <article>
      <label>
        İşlem kayıtlarında ara
        <input
          type="search"
          value={q}
          onChange={(e) => set(e.target.value)}
          placeholder="Yönetici, işlem, kayıt veya IP"
        />
      </label>
      <Table
        headers={["Tarih", "Yönetici", "İşlem", "Kayıt", "IP"]}
        rows={rows.map(([t, ...r]) => ["Bugün " + t, ...r])}
      />
      {!rows.length && <p>Eşleşen işlem yok.</p>}
    </article>
  );
}

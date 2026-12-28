const MAIL_VARS: [string, string][] = [
  ["{{ad}}", "Müşterinin adı"],
  ["{{siparis_no}}", "Sipariş numarası"],
  ["{{toplam}}", "Sipariş toplamı"],
  ["{{urunler}}", "Ürün listesi"],
  ["{{odeme}}", "Ödeme yöntemi"],
  ["{{durum}}", "Sipariş durumu"],
  ["{{kargo}}", "Kargo firması ve takip bilgisi (varsa)"],
  ["{{havale}}", "Havale/EFT bilgisi (yalnızca havale siparişinde)"],
  ["{{takip_linki}}", "Sipariş takip bağlantısı"],
  ["{{magaza}}", "Mağaza adı"],
  ["{{telefon}}", "Mağaza telefonu"],
];
export type FieldType =
  | "text"
  | "textarea"
  | "bool"
  | "money"
  | "number"
  | "color"
  | "select"
  | "image";
export type Field = {
  key: string;
  secret?: boolean;
  label: string;
  type?: FieldType;
  hint?: string;
  options?: [string, string][];
};

export const SETTING_GROUPS: { title: string; fields: Field[] }[] = [
  {
    title: "Mağaza bilgileri",
    fields: [
      { key: "store_name", label: "Mağaza adı" },
      { key: "store_tagline", label: "Slogan" },
      { key: "store_phone", label: "Telefon" },
      {
        key: "store_whatsapp",
        label: "WhatsApp numarası",
        hint: "Ülke kodu ile, başında + olmadan: 905XXXXXXXXX",
      },
      { key: "store_email", label: "E-posta" },
      { key: "store_address", label: "Adres", type: "textarea" },
      { key: "store_hours", label: "Çalışma saatleri" },
      { key: "store_map_url", label: "Harita bağlantısı" },
      { key: "company_title", label: "Ticari unvan" },
      { key: "mersis_no", label: "Mersis no" },
      { key: "tax_info", label: "Vergi bilgisi" },
    ],
  },
  {
    title: "Sosyal medya",
    fields: [
      { key: "instagram_url", label: "Instagram" },
      { key: "facebook_url", label: "Facebook" },
      { key: "tiktok_url", label: "TikTok" },
    ],
  },
  {
    title: "Görünüm (tema)",
    fields: [
      {
        key: "theme_color",
        label: "Ana renk",
        type: "color",
        hint: "Düğmeler, başlıklar ve koyu alanlar bu renkten türetilir. Boş bırakırsanız Akasya teması kullanılır.",
      },
      {
        key: "theme_font",
        label: "Yazı stili",
        type: "select",
        options: [
          ["default", "Varsayılan (zarif başlık + sade metin)"],
          ["modern", "Modern (her yerde sade yazı)"],
          ["classic", "Klasik (her yerde serif yazı)"],
        ],
      },
      {
        key: "logo_url",
        label: "Logo görseli",
        type: "image",
        hint: "Bilgisayardan yükleyin ya da https:// adresi yazın. Boşsa mevcut logo kullanılır.",
      },
    ],
  },
  {
    title: "Duyuru şeridi",
    fields: [
      {
        key: "announcement_enabled",
        label: "Duyuru şeridi açık",
        type: "bool",
      },
      { key: "announcement", label: "Duyuru metni" },
    ],
  },
  {
    title: "Kargo",
    fields: [
      {
        key: "free_shipping_threshold",
        label: "Ücretsiz kargo limiti (TL)",
        type: "money",
      },
      {
        key: "shipping_fee",
        label: "Kargo ücreti (TL)",
        type: "money",
        hint: "Genel ücret. Aşağıdaki il listesinde olmayan her yerde bu geçerlidir.",
      },
      {
        key: "shipping_zones",
        label: "İl bazlı kargo ücreti",
        type: "textarea",
        hint: "Her satıra bir grup: iller virgülle, iki nokta, ücret (TL). Örnek: VAN, HAKKARİ, ŞIRNAK: 199,90  ·  İSTANBUL, ANKARA: 99. Ücretsiz kargo limiti aşılırsa yine ücretsizdir.",
      },
      { key: "service_vat_rate", label: "Kargo/hizmet bedeli KDV % (fatura)" },
      { key: "shipping_days", label: "Teslimat süresi metni" },
    ],
  },
  {
    title: "Ödeme yöntemleri",
    fields: [
      {
        key: "card_enabled",
        label: "Kredi / banka kartı (iyzico)",
        type: "bool",
        hint: "Anahtarlar Entegrasyonlar sayfasından girilir.",
      },
      { key: "bank_enabled", label: "Havale / EFT", type: "bool" },
      {
        key: "bank_accounts",
        label: "Banka hesapları",
        type: "textarea",
        hint: "Her satır: Banka | Hesap sahibi | IBAN",
      },
      { key: "cod_enabled", label: "Kapıda ödeme", type: "bool" },
      {
        key: "cod_fee",
        label: "Kapıda ödeme hizmet bedeli (TL)",
        type: "money",
      },
      {
        key: "cod_max_total",
        label: "Kapıda ödeme üst limit (TL)",
        type: "money",
      },
      {
        key: "whatsapp_order_enabled",
        label: "WhatsApp ile sipariş",
        type: "bool",
      },
      {
        key: "installment_enabled",
        label: "Ürün sayfasında taksit tablosu",
        type: "bool",
        hint: "Yalnızca bilgilendirme amaçlıdır; gerçek taksit ve vade farkı iyzico/kart anlaşmasına göre ödeme adımında kesinleşir.",
      },
      {
        key: "installment_rates",
        label: "Taksit oranları",
        hint: "Biçim: taksit sayısı:vade farkı yüzdesi, virgülle. Örnek: 2:0,3:0,6:7.5,9:12 (0 = vade farksız). Anlaşmanıza uymayan oranı yazmayın.",
      },
      {
        key: "installment_min",
        label: "Taksit başına en az tutar (TL)",
        type: "money",
      },
    ],
  },
  {
    title: "Puan sistemi",
    fields: [
      { key: "points_enabled", label: "Puan sistemi açık", type: "bool" },
      {
        key: "points_earn_percent",
        label: "Kazanılan puan oranı (%)",
        type: "number",
      },
      {
        key: "points_max_percent",
        label: "Sepetin en çok kaçı puanla ödenebilir (%)",
        type: "number",
      },
      {
        key: "points_signup_bonus",
        label: "Üyelik hediyesi puan",
        type: "number",
      },
    ],
  },
  {
    title: "Toptan / bayi",
    fields: [
      { key: "wholesale_enabled", label: "Bayi sistemi açık", type: "bool" },
      {
        key: "wholesale_min_order",
        label: "Bayi asgari sipariş tutarı (TL)",
        type: "money",
      },
    ],
  },
  {
    title: "İade ve stok",
    fields: [
      {
        key: "preorder_note",
        label: "Ön sipariş açıklaması",
        type: "textarea",
        hint: "Ürün etiketine on-siparis eklenen ürünlerde stok 0 iken gösterilir.",
      },
      { key: "return_days", label: "İade süresi (gün)", type: "number" },
      {
        key: "low_stock_threshold",
        label: "Az stok uyarı sınırı",
        type: "number",
      },
    ],
  },
  {
    title: "SEO ve takip",
    fields: [
      {
        key: "seo_title",
        label: "Site başlığı",
        hint: "Google’da başlık olarak görünür; 50–60 karakter ve ana arama ifadesini (taze unlu mamuller) içermeli.",
      },
      {
        key: "seo_description",
        label: "Site açıklaması",
        type: "textarea",
        hint: "Arama sonucunda başlığın altında çıkar; 140–160 karakter. Yapay zekâ özetleri de bu cümleyi kullanır: ne sattığınızı ve kime sattığınızı net yazın.",
      },
      {
        key: "seo_og_image",
        label: "Paylaşım görseli",
        type: "image",
        hint: "WhatsApp/Instagram/X paylaşımlarında görünen 1200x630 JPG/PNG adresi. Boşsa logo kullanılır.",
      },
      {
        key: "gtm_id",
        label: "Google Tag Manager ID",
        hint: 'GTM-XXXXXXX. Girilirse GA4 ve tüm etiketler GTM üzerinden yönetilir (olaylar dataLayer\'a gönderilir). Çerez onayına kadar Consent Mode v2 ile "reddedildi" başlar.',
      },
      {
        key: "google_analytics_id",
        label: "Google Analytics (GA4) ID",
        hint: "G-XXXXXXXXXX. GTM kullanmıyorsanız doğrudan GA4 yüklenir.",
      },
      {
        key: "search_console_verification",
        label: "Search Console doğrulama kodu",
        hint: "Search Console > HTML etiketi yönteminde verilen content değeri (yalnızca kod). sitemap.xml adresi: /sitemap.xml",
      },
      {
        key: "analytics_embed_url",
        label: "Analiz raporu adresi (Looker Studio)",
        hint: "Looker Studio > Paylaş > Raporu yerleştir > URL. https://lookerstudio.google.com/embed/ ile başlar; Raporlar sayfasında gösterilir.",
      },
      { key: "meta_pixel_id", label: "Meta Pixel ID" },
    ],
  },
  {
    title: "Canlı sohbet (Chatwoot)",
    fields: [
      {
        key: "quick_replies",
        label: "Gelen kutusu hazır cevapları",
        type: "textarea",
        hint: "Her satıra bir cevap. Yanıt yazarken tek tıkla eklenir.",
      },
      {
        key: "chatwoot_url",
        label: "Chatwoot adresi",
        hint: "Bulut: https://app.chatwoot.com — kendi sunucunuz varsa onun adresi (https ile, sonunda / olmadan).",
      },
      {
        key: "chatwoot_token",
        label: "Website token",
        hint: "Chatwoot > Ayarlar > Gelen Kutuları > (web sitesi kutusu) > Yapılandırma bölümündeki websiteToken değeri. Boşsa sohbet kapalıdır; yalnızca çerez onayından sonra yüklenir.",
      },
    ],
  },
  {
    title: "Entegrasyonlar",
    fields: [
      {
        key: "shipping_provider",
        label: "DHL takip numarası",
        type: "select",
        options: [
          ["manual", "Elle girilir (DHL panelinden alınan numara)"],
          ["mock", "Deneme: sahte takip numarası üret"],
        ],
        hint: "Gerçek DHL API bağlantısı sözleşme bilgileri gelince eklenecek.",
      },
      {
        key: "sms_enabled",
        label: "SMS bildirimleri açık (Netgsm)",
        type: "bool",
        hint: "Netgsm bilgileri Entegrasyonlar sayfasından girilir.",
      },
      {
        key: "sms_on_confirmed",
        label: "Sipariş onaylanınca SMS",
        type: "bool",
      },
      {
        key: "sms_on_shipped",
        label: "Kargoya verilince SMS (takip no ile)",
        type: "bool",
      },
      {
        key: "abandoned_cart_enabled",
        label: "Terk edilen sepet e-postası",
        type: "bool",
        hint: "Yalnızca üye sepetleri. Müşteriden pazarlama izni alındığından emin olun (KVKK / ETK).",
      },
      {
        key: "abandoned_cart_hours",
        label: "Sepet kaç saat işlemsiz kalınca hatırlatılsın",
        type: "number",
      },
    ],
  },
  {
    title: "Bildirimler",
    fields: [
      {
        key: "admin_notify_email",
        label: "Yeni sipariş bildirim e-postası",
        hint: "SMTP bilgileri Entegrasyonlar sayfasından girilir.",
      },
    ],
  },
  {
    title: "E-posta şablonları",
    fields: [
      {
        key: "mail_confirm_subject",
        label: "Sipariş alındı: konu",
        hint:
          "Boş bırakırsanız varsayılan metin kullanılır. Kullanılabilir alanlar: " +
          MAIL_VARS.map(([k]) => k).join(" "),
      },
      {
        key: "mail_confirm_body",
        label: "Sipariş alındı: metin",
        type: "textarea",
      },
      { key: "mail_status_subject", label: "Durum değişti: konu" },
      {
        key: "mail_status_body",
        label: "Durum değişti: metin",
        type: "textarea",
        hint: "Örn. kargoya verildiğinde ya da hazırlanırken giden e-posta. {{kargo}} takip bilgisini ekler.",
      },
    ],
  },
  {
    title: "Ana sayfa",
    fields: [
      { key: "home_story_title", label: "Hikâye başlığı" },
      { key: "home_story_text", label: "Hikâye metni", type: "textarea" },
    ],
  },
  {
    title: "Bakım modu",
    fields: [
      {
        key: "maintenance_mode",
        label: "Siteyi bakıma al",
        type: "bool",
        hint: "Açıkken yalnızca giriş yapmış yöneticiler siteyi görür.",
      },
      { key: "maintenance_message", label: "Bakım mesajı", type: "textarea" },
    ],
  },
];

export const services: { title: string; fields: Field[] }[] = [
  {
    title: "iyzico (kartla ödeme)",
    fields: [
      { key: "IYZICO_API_KEY", label: "API anahtarı", secret: true },
      { key: "IYZICO_SECRET_KEY", label: "Gizli anahtar", secret: true },
      {
        key: "IYZICO_BASE_URL",
        label: "API adresi",
        hint: "Test: https://sandbox-api.iyzipay.com · Canlı: https://api.iyzipay.com",
      },
    ],
  },
  {
    title: "E-posta (SMTP)",
    fields: [
      { key: "SMTP_HOST", label: "Sunucu" },
      { key: "SMTP_PORT", label: "Port", hint: "465 (SSL) ya da 587" },
      { key: "SMTP_USER", label: "Kullanıcı" },
      { key: "SMTP_PASS", label: "Şifre", secret: true },
      {
        key: "SMTP_FROM",
        label: "Gönderen",
        hint: "Örn. Akasya <bilgi@example.com>",
      },
    ],
  },
  {
    title: "SMS (Netgsm)",
    fields: [
      { key: "NETGSM_USERCODE", label: "Kullanıcı kodu" },
      { key: "NETGSM_PASSWORD", label: "Şifre", secret: true },
      { key: "NETGSM_HEADER", label: "Başlık" },
    ],
  },
  {
    title: "Gelen kutusu (Chatwoot)",
    fields: [
      {
        key: "CHATWOOT_ACCOUNT_ID",
        label: "Hesap numarası",
        hint: "Chatwoot adres çubuğunda /accounts/ sonrasındaki sayı. Chatwoot adresi Ayarlar sayfasındadır.",
      },
      {
        key: "CHATWOOT_API_TOKEN",
        label: "API erişim anahtarı",
        secret: true,
        hint: "Chatwoot > Profil ayarları > Access Token. WhatsApp, Instagram ve e-posta kanalları Chatwoot’ta bağlanır.",
      },
    ],
  },
  {
    title: "Webhook",
    fields: [
      {
        key: "ORDER_WEBHOOK_URL",
        label: "Sipariş bildirim adresi (giden)",
        hint: "https:// ile başlar. Yeni siparişte ve durum değişince JSON gönderilir; X-Signature başlığı HMAC-SHA256 imzasıdır.",
      },
      { key: "ORDER_WEBHOOK_SECRET", label: "İmza anahtarı", secret: true },
      {
        key: "CARGO_WEBHOOK_TOKEN",
        label: "Kargo bildirimi anahtarı (gelen)",
        secret: true,
        hint: 'DHL tarafı /api/webhooks/kargo adresine "Authorization: Bearer <anahtar>" ile {"trackingNumber":"…","status":"DELIVERED"} gönderir.',
      },
    ],
  },
];

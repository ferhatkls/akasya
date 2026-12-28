import Link from "next/link";
import { bakery } from "@/lib/bakery";
import { documents } from "@/lib/legal";
import AkasyaSign from "./AkasyaSign";
import "./footer.css";

const stores: { name: string; icon: string; url?: string }[] = [
  { name: "App Store", icon: "phone_iphone" },
  { name: "Google Play", icon: "play_arrow" },
];

export default function Footer() {
  return (
    <footer className="bakeryFooter">
      <div className="footerWrap">
        <div className="footerMain">
          <div className="footerIdentity">
            <Link
              className="footerSign"
              href="/"
              aria-label="Akasya Unlu Mamulleri ana sayfa"
            >
              <AkasyaSign
                fill="#973727"
                className="w-[174px] max-md:w-[clamp(132px,calc(100vw-180px),158px)]"
              />
            </Link>
            <p>Niksar’ın kalbinde, Bengiler’in mahalle fırını.</p>
            <a href={bakery.instagram}>
              <span aria-hidden className="material-symbols-outlined">
                photo_camera
              </span>
              @akasyaunlumamulleri
            </a>
          </div>
          <nav aria-label="Mağaza">
            <h2>Keşfet</h2>
            <Link href="/urunler">Tüm ürünler</Link>
            <Link href="/hakkimizda">Hikâyemiz</Link>
            <Link href="/hesabim">Hesabım</Link>
            <Link href="/siparislerim">Siparişlerim</Link>
          </nav>
          <div>
            <h2>Fırınımız</h2>
            <a href={bakery.directions}>{bakery.address}</a>
            <a href={bakery.tel}>{bakery.phone}</a>
            <Link href="/subemiz">Şubemiz ve saatler</Link>
            <Link href="/iletisim">Bize ulaşın ↗</Link>
          </div>
          <div className="footerApp">
            <h2>Akasya cebinde</h2>
            <p>
              {stores.some((s) => s.url)
                ? "Uygulamamızı indirin."
                : "Mobil uygulamamız yakında burada."}
            </p>
            <div className="footerStores">
              {stores.map(({ name, icon, url }) => {
                const content = (
                  <>
                    <span aria-hidden className="material-symbols-outlined">
                      {icon}
                    </span>
                    <span>
                      <small>{url ? "İndir" : "Yakında"}</small>
                      {name}
                    </span>
                  </>
                );
                return url ? (
                  <a key={name} href={url}>
                    {content}
                  </a>
                ) : (
                  <span key={name}>{content}</span>
                );
              })}
            </div>
          </div>
        </div>
        <nav className="footerLegal" aria-label="Yasal bilgiler">
          {documents.map((d) => (
            <Link key={d.slug} href={"/yasal/" + d.slug}>
              {d.title}
            </Link>
          ))}
        </nav>
        <div className="footerBase">
          <span>© {new Date().getFullYear()} Akasya Unlu Mamulleri</span>
          <span>Demo mağaza · Gerçek sipariş veya ödeme alınmaz.</span>
        </div>
      </div>
    </footer>
  );
}

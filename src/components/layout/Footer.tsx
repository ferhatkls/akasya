import Link from "next/link";
import { bakeryInfo } from "@/lib/site-pages";
import { legalLinks } from "@/lib/site-pages";
import AkasyaSign from "./AkasyaSign";
import "./footer.css";

const stores: { name: string; icon: string; url?: string }[] = [
  { name: "App Store", icon: "phone_iphone" },
  { name: "Google Play", icon: "play_arrow" },
];

export default async function Footer() {
  const [bakery, documents] = await Promise.all([bakeryInfo(), legalLinks()]);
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
            <a href={bakery.directions}>{bakery.address}</a>
            <a href={bakery.tel}>{bakery.phone}</a>
            <a href={bakery.instagram}>
              <span aria-hidden className="material-symbols-outlined">
                photo_camera
              </span>
              @{bakery.handle}
            </a>
          </div>
          <nav aria-label="Mağaza">
            <h2>Keşfet</h2>
            <Link href="/urunler">Tüm ürünler</Link>
            <Link href="/hesabim">Hesabım</Link>
            <Link href="/siparislerim">Siparişlerim</Link>
          </nav>
          <nav aria-label="Kurumsal">
            <h2>Kurumsal</h2>
            <Link href="/hakkimizda">Hakkımızda</Link>
            <Link href="/subemiz">Şubemiz ve saatler</Link>
            <Link href="/sss">SSS</Link>
            <Link href="/blog">Blog</Link>
          </nav>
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

import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/playfair-display/600.css";
import "@fontsource/playfair-display/700.css";
import "@fontsource/red-hat-mono/500.css";
import "material-symbols/outlined.css";
import "./styles.css";
export const metadata = {
  title: "Akasya Unlu Mamulleri · Niksar, Tokat",
  description:
    "Niksar Bengiler’deki Akasya Unlu Mamulleri’nin ekmek, simit, börek ve tatlı çeşitlerini keşfedin.",
  icons: { icon: "/images/logo/akasya.svg" },
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body className="bg-light-surface text-light-on-surface font-body antialiased min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}

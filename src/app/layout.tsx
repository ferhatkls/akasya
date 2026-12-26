import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/playfair-display/600.css";
import "@fontsource/playfair-display/700.css";
import "@fontsource/red-hat-mono/500.css";
import "material-symbols/outlined.css";
import "./styles.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
export const metadata = {
  title: "Akasya Unlu Mamulleri · Demo",
  description: "Akasya Unlu Mamulleri demo mağazası",
  icons: { icon: "/images/logo/akasya-profil.webp" },
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body className="bg-light-surface text-light-on-surface font-body antialiased min-h-screen flex flex-col">
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}

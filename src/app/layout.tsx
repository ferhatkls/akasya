import NoticeProvider from "@/components/ui/NoticeProvider";
import "@fontsource-variable/lora";
import "@fontsource-variable/lora/wght-italic.css";
import "@fontsource-variable/nunito-sans";
// Keep the lettering beneath the storefront logo unchanged.
import "@fontsource/poppins/600.css";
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
        <NoticeProvider>{children}</NoticeProvider>
      </body>
    </html>
  );
}

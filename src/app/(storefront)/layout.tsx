import { storeSettings } from "@/lib/store-settings";
import "./customer.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
export default async function Storefront({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await storeSettings();
  return (
    <>
      {settings.showAnnouncement && (
        <aside className="bg-dark-chocolate text-cream text-center py-2 px-4 text-sm break-words">
          {settings.announcement}
        </aside>
      )}
      <Header />
      {children}
      <Footer />
    </>
  );
}

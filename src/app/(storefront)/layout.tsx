import "./customer.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
export default function Storefront({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Header />
      {children}
      <Footer />
    </>
  );
}

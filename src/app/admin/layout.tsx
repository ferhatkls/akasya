import { counters } from "./data";
import Nav from "./Nav";
import "./panel.css";
import "./orders.css";
export const metadata = { title: "Akasya · Yönetim" };
export default async function Panel({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="panel">
      <div className="frame">
        <Nav counts={await counters()} />
        <main className="min-w-0 p-4 sm:p-7 xl:p-9">{children}</main>
      </div>
    </div>
  );
}

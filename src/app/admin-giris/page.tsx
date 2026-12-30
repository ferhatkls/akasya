import { isAdmin } from "@/lib/admin";
import { redirect } from "next/navigation";
import Link from "next/link";
import Brand from "@/components/layout/Brand";
import LoginForm from "./LoginForm";
import "../(storefront)/customer.css";
export const metadata = { title: "Yönetici girişi | Akasya" };
export default async function AdminLogin() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main className="customer flex-1 grid place-items-center p-5 bg-[#eee9e1]">
      <section className="w-full max-w-md rounded-3xl bg-[#fffdf9] border border-[#eee5db] p-7 sm:p-10 shadow-sm">
        <Link href="/" className="inline-flex items-center gap-3 mb-8">
          <Brand />
        </Link>
        <h1>Yönetici girişi</h1>
        <p className="mb-6">
          Akasya yönetim paneline erişmek için giriş yapın.
        </p>
        <LoginForm />
        <Link
          href="/"
          className="inline-block mt-6 text-[#604d42] hover:text-[#233e30]"
        >
          ← Mağazaya dön
        </Link>
      </section>
    </main>
  );
}

import { isAdmin } from "@/lib/admin";
import { redirect } from "next/navigation";
import Link from "next/link";
import AkasyaSign from "@/components/layout/AkasyaSign";
import LoginForm from "./LoginForm";
import "../(storefront)/customer.css";
export const metadata = { title: "Yönetici girişi | Akasya" };
export default async function AdminLogin() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main className="customer flex-1 grid place-items-center p-5 bg-[#edf1dd]">
      <section className="w-full max-w-md rounded-3xl bg-[#fffaf0] p-7 sm:p-10 shadow-sm">
        <Link href="/" className="block w-40 mb-9">
          <AkasyaSign fill="#973727" />
        </Link>
        <h1>Yönetici girişi</h1>
        <p className="mb-6">
          Akasya yönetim paneline erişmek için giriş yapın.
        </p>
        <LoginForm />
        <Link href="/" className="inline-block underline mt-6">
          ← Mağazaya dön
        </Link>
      </section>
    </main>
  );
}

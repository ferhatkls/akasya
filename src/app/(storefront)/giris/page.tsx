import { customer } from "@/lib/customer";
import { redirect } from "next/navigation";
import LoginForm from "./LoginForm";
import Image from "next/image";
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; yenilendi?: string }>;
}) {
  const { next: target, yenilendi } = await searchParams;
  const next =
    target === "odeme" || target === "iletisim" || target === "favoriler"
      ? target
      : "hesabim";
  if (await customer())
    redirect(
      next === "iletisim"
        ? "/iletisim#mesaj"
        : next === "favoriler"
          ? "/hesabim?bolum=favoriler"
          : "/" + next,
    );
  return (
    <main className="flex-1 max-w-[1280px] mx-auto w-full px-gutter-xl py-section flex items-center justify-center">
      <div className="w-full max-w-4xl rounded-xl overflow-hidden bg-light-surface-container-lowest border border-light-outline-variant shadow-sm grid grid-cols-12">
        <div className="col-span-5 bg-light-secondary flex flex-col justify-between p-gutter-xl text-light-on-secondary">
          <div>
            <h1 className="font-headline text-headline-lg mb-2">
              Akasya Ailesine Hoş Geldiniz
            </h1>
            <p className="font-body text-body-md">
              Siparişlerinizi kolayca takip edin, favori lezzetlerinizi kaydedin
              ve kayıtlı adreslerinizle hızlıca sipariş verin.
            </p>
          </div>
          <Image
            alt="Akasya’nın kalp şeklinde dizilmiş simit ve hamur işleri"
            className="hidden lg:block w-full h-56 object-cover rounded-lg border border-light-outline-variant mt-gutter-lg"
            height="850"
            src="/images/about/akasya-lezzetleri.webp"
            width="1100"
            sizes="(max-width: 760px) 92vw, 50vw"
          />
        </div>

        <LoginForm next={next} reset={yenilendi === "1"} />
      </div>
    </main>
  );
}

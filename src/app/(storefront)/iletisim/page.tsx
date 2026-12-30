import { bakeryInfo } from "@/lib/site-pages";
import { customer } from "@/lib/customer";
import Link from "next/link";
import ContactForm from "./ContactForm";

export default async function Contact({
  searchParams,
}: {
  searchParams: Promise<{ konu?: string }>;
}) {
  const returns = (await searchParams).konu === "iade";
  const [user, bakery] = await Promise.all([
    returns ? null : customer(),
    bakeryInfo(),
  ]);
  return (
    <main className="mb-section flex-1 max-w-[1280px] mx-auto w-full px-gutter-xl py-gutter-xl">
      <div className="mb-gutter-xl">
        <h1 className="font-headline text-display-md text-light-on-surface">
          {returns ? bakery.returnsTitle : bakery.title}
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant mt-1">
          {returns ? bakery.returnsIntro : bakery.intro}
        </p>
      </div>
      <div className="grid grid-cols-12 gap-gutter-xl items-start">
        <div
          className={
            returns
              ? "col-span-12 mx-auto w-full max-w-2xl flex flex-col gap-gutter-lg"
              : "col-span-12 md:col-span-5 flex flex-col gap-gutter-lg"
          }
        >
          <div className="rounded-xl bg-light-secondary text-light-on-secondary border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md">
              İletişim Bilgileri
            </h2>
            <a
              className="flex items-start gap-gutter-sm hover:underline"
              href={bakery.directions}
            >
              <span aria-hidden className="material-symbols-outlined shrink-0 mt-0.5">
                location_on
              </span>
              <span>{bakery.address}</span>
            </a>
            <div className="flex items-start gap-gutter-sm">
              <span
                aria-hidden="true"
                className="material-symbols-outlined shrink-0 text-[20px] mt-0.5"
              >
                call
              </span>
              <div>
                <div className="font-label text-label-md">Telefon</div>
                <div className="font-body text-body-md">
                  <a className="font-semibold underline" href={bakery.tel}>
                    {bakery.phone}
                    {returns ? " · Hemen ara" : ""}
                  </a>
                </div>
              </div>
            </div>
            {!returns && (
              <div className="flex items-start gap-gutter-sm">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined shrink-0 text-[20px] mt-0.5"
                >
                  mail
                </span>
                <div>
                  <div className="font-label text-label-md">Mesaj</div>
                  <div className="font-body text-body-md">
                    {user ? (
                      <a className="underline" href="#mesaj">
                        İletişim formunu aç
                      </a>
                    ) : (
                      <Link className="underline" href="/giris?next=iletisim">
                        Mesaj göndermek için giriş yapın
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            )}
            <div className="flex items-start gap-gutter-sm">
              <span
                aria-hidden="true"
                className="material-symbols-outlined shrink-0 text-[20px]"
              >
                photo_camera
              </span>
              <div>
                <div className="text-label-md">Instagram</div>
                <a
                  className="text-body-md hover:underline"
                  target="_blank"
                  rel="noreferrer"
                  href={bakery.instagram}
                >
                  @{bakery.handle}
                </a>
              </div>
            </div>
          </div>
          <Link
            href="/subemiz"
            className="rounded-xl border border-light-outline-variant bg-white p-gutter-lg flex items-center justify-between hover:bg-light-surface-container-low"
          >
            <span className="text-label-lg">Şubemiz ve çalışma saatleri</span>
            <span aria-hidden="true" className="material-symbols-outlined">
              arrow_forward
            </span>
          </Link>
        </div>
        {!returns && (
          <div
            id="mesaj"
            className="col-span-12 md:col-span-7 scroll-mt-32 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-lg"
          >
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Bize Mesaj Gönderin
            </h2>
            {user ? (
              <>
                <p>
                  Yanıtları{" "}
                  <Link href="/hesabim?bolum=mesajlar" className="underline">
                    Hesabım › Mesajlarım
                  </Link>{" "}
                  bölümünden takip edebilirsiniz.
                </p>
                <ContactForm />
              </>
            ) : (
              <>
                <p>
                  Mesaj göndermek ve yanıtları takip etmek için giriş yapın veya
                  hesap oluşturun.
                </p>
                <Link
                  className="self-start rounded-full bg-light-primary text-light-on-primary px-gutter-xl py-3.5 font-label"
                  href="/giris?next=iletisim"
                >
                  Giriş yap veya kayıt ol
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

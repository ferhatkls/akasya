import Image from "next/image";
import Link from "next/link";

export default function Branch() {
  return (
    <main className="max-w-[1280px] mx-auto w-full flex-1 px-gutter-xl py-section">
      <div className="grid grid-cols-12 gap-gutter-xl items-center">
        <div className="col-span-6">
          <Image
            src="/images/about/sube-girisi.webp"
            alt="Akasya Unlu Mamulleri şube girişi ve vitrini"
            width={720}
            height={900}
            sizes="(max-width: 1023px) 95vw, 50vw"
            priority
            className="rounded-xl w-full object-cover h-[540px] max-md:h-[340px] border border-light-outline-variant"
          />
        </div>
        <div className="col-span-6 flex flex-col gap-gutter-lg">
          <div>
            <span className="rounded-full inline-flex items-center gap-2 bg-soft-mint px-3 py-1 text-label-md">
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                storefront
              </span>
              Akasya Unlu Mamulleri
            </span>
            <h1 className="font-headline text-display-md mt-4">Şubemiz</h1>
          </div>
          <dl className="rounded-xl bg-white border border-light-outline-variant divide-y divide-light-outline-variant px-gutter-lg">
            {[
              [
                "location_on",
                "Şube konumu",
                "Yol tarifi için bize ulaşabilirsiniz.",
              ],
              [
                "schedule",
                "Çalışma Saatleri",
                "Gelmeden önce güncel saatleri telefonla teyit edebilirsiniz.",
              ],
              ["call", "Telefon", "0541 101 06 60"],
            ].map(([icon, title, value]) => (
              <div key={icon} className="flex gap-4 py-5">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-[22px]"
                >
                  {icon}
                </span>
                <div>
                  <dt className="text-title-md">{title}</dt>
                  <dd className="mt-1 text-body-md text-light-on-surface-variant">
                    {value}
                  </dd>
                </div>
              </div>
            ))}
          </dl>
          <Link
            className="inline-flex self-start items-center gap-2 rounded-full px-gutter-lg py-3 bg-apricot text-label-lg hover:opacity-90"
            href="/iletisim"
          >
            İletişime Geç
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              arrow_forward
            </span>
          </Link>
        </div>
      </div>
    </main>
  );
}

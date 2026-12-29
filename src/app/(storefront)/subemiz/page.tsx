import Image from "next/image";
import { bakeryInfo, sitePage } from "@/lib/site-pages";

export default async function Branch() {
  const [bakery, page] = await Promise.all([bakeryInfo(), sitePage("subemiz")]);
  return (
    <main className="max-w-[1280px] mx-auto w-full flex-1 px-gutter-xl py-section">
      <div className="grid grid-cols-12 gap-gutter-xl items-center">
        <div className="col-span-6">
          <Image
            src={page.image1}
            alt={page.alt1}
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
              {page.brand}
            </span>
            <h1 className="font-headline text-display-md mt-4">{page.title}</h1>
          </div>
          <dl className="rounded-xl bg-white border border-light-outline-variant divide-y divide-light-outline-variant px-gutter-lg">
            {[
              ["location_on", "Şube konumu", bakery.address, bakery.google],
              ["schedule", "Çalışma Saatleri", page.hours, bakery.tel],
              ["call", "Telefon", bakery.phone, bakery.tel],
            ].map(([icon, title, value, href]) => (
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
                    <a href={href} className="hover:underline">
                      {value}
                    </a>
                  </dd>
                </div>
              </div>
            ))}
          </dl>
          <a
            className="inline-flex self-start items-center gap-2 rounded-full px-gutter-lg py-3 bg-apricot text-label-lg hover:opacity-90"
            href={bakery.directions}
          >
            Yol tarifi al
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              arrow_forward
            </span>
          </a>
        </div>
      </div>
    </main>
  );
}

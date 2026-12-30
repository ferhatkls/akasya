import { sitePage } from "@/lib/site-pages";
import Link from "next/link";
import Image from "next/image";
export default async function About() {
  const page = await sitePage("hakkimizda");
  return (
    <main className="flex-1">
      <section className="max-w-[1280px] mx-auto px-gutter-xl py-section grid grid-cols-12 gap-gutter-xl items-center">
        <div className="col-span-6 flex flex-col gap-gutter-md">
          <span className="self-start px-3 py-1 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-md">
            {page.brand}
          </span>
          <h1 className="font-headline text-display-lg text-light-on-surface text-balance">
            {page.title}
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
            {page.intro}
          </p>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            {page.description}
          </p>
        </div>
        <div className="col-span-6">
          <Image
            alt={page.alt1}
            className="w-full h-[440px] object-cover rounded-xl border border-light-outline-variant shadow-sm"
            height="850"
            src={page.image1}
            width="1100"
            sizes="(max-width: 760px) 92vw, 50vw"
          />
        </div>
      </section>

      <section className="bg-light-secondary text-light-on-secondary py-section">
        <div className="max-w-[1280px] mx-auto px-gutter-xl">
          <h2 className="font-headline text-headline-lg text-center mb-gutter-xl">
            {page.section}
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-stretch">
            <article className="rounded-xl bg-light-surface text-light-on-surface p-gutter-xl border border-light-outline-variant flex flex-col gap-gutter-sm">
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-3xl text-light-primary"
              >
                grain
              </span>
              <h3 className="font-headline text-headline-sm">{page.first}</h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {page.firstText}
              </p>
            </article>
            <article className="rounded-xl bg-light-surface text-light-on-surface p-gutter-xl border border-light-outline-variant flex flex-col gap-gutter-sm">
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-3xl text-light-primary"
              >
                local_fire_department
              </span>
              <h3 className="font-headline text-headline-sm">{page.second}</h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {page.secondText}
              </p>
            </article>
            <article className="rounded-xl bg-light-surface text-light-on-surface p-gutter-xl border border-light-outline-variant flex flex-col gap-gutter-sm">
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-3xl text-light-primary"
              >
                verified
              </span>
              <h3 className="font-headline text-headline-sm">{page.third}</h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {page.thirdText}
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-gutter-xl py-section">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-gutter-xl">
          <div>
            <h2 className="font-headline text-headline-lg text-light-on-surface">
              {page.gallery}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              {page.caption}
            </p>
          </div>
          <Link
            className="inline-flex items-center px-gutter-lg py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90"
            href="/urunler"
          >
            <span>{page.button}</span>
          </Link>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
          <Image
            alt={page.alt2}
            className="w-full h-72 object-cover rounded-xl border border-light-outline-variant"
            height="850"
            src={page.image2}
            width="1100"
            sizes="(max-width: 760px) 92vw, 50vw"
          />
          <Image
            alt={page.alt3}
            className="w-full h-72 object-cover rounded-xl border border-light-outline-variant"
            height="850"
            src={page.image3}
            width="1100"
            sizes="(max-width: 760px) 92vw, 50vw"
          />
          <Image
            alt={page.alt4}
            className="w-full h-72 object-cover rounded-xl border border-light-outline-variant"
            height="850"
            src={page.image4}
            width="1100"
            sizes="(max-width: 760px) 92vw, 50vw"
          />
        </div>
      </section>
    </main>
  );
}

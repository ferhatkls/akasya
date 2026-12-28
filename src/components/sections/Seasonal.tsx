import { catalog } from "@/lib/db";
import Link from "next/link";
import Image from "next/image";
export default async function Seasonal() {
  const p = (await catalog()).products.find((p) => p.seasonal);
  if (!p) return null;
  return (
    <section className="max-w-[1280px] mx-auto px-gutter-xl pb-section reveal-on-scroll">
      <div className="rounded-xl bg-light-secondary text-light-on-secondary overflow-hidden grid grid-cols-12 items-center border border-light-outline-variant">
        <div className="col-span-6 p-gutter-xl flex flex-col gap-gutter-md">
          <span className="self-start px-3 py-1 rounded-full bg-accent text-on-accent font-label text-label-sm">
            Mevsimlik Seçki
          </span>
          <h2 className="font-headline text-display-md text-light-on-secondary text-balance">
            {p.name}
          </h2>
          <p className="font-body text-body-lg text-light-on-secondary max-w-prose text-pretty">
            {p.description}
          </p>
          <div className="flex items-center gap-gutter-md pt-gutter-xs">
            <Link
              className="inline-flex items-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90"
              href={"/urun?slug=" + p.slug}
            >
              <span>Hemen İncele</span>
            </Link>
            <span className="font-title text-title-lg text-light-on-secondary tabular-nums">
              {p.price}
            </span>
          </div>
        </div>
        <div className="col-span-6 h-full">
          <Image
            alt={p.name}
            className="w-full h-[380px] object-cover"
            height="850"
            src={p.image}
            width="1100"
            sizes="(max-width: 760px) 92vw, 50vw"
          />
        </div>
      </div>
    </section>
  );
}

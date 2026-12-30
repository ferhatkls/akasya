import { bakeryInfo } from "@/lib/site-pages";
import Link from "next/link";
export default async function Delivery({
  tag = "Akasya’ya uğrayın",
  title = "Niksar’da bizi bulun",
  buttonLabel = "Yol tarifi al",
  linkLabel = "Bize ulaşın →",
}: {
  tag?: string;
  title?: string;
  buttonLabel?: string;
  linkLabel?: string;
}) {
  const bakery = await bakeryInfo();
  return (
    <section className="visitBand">
      <div>
        <span className="flourLabel">{tag}</span>
        <h2>{title}</h2>
        <p>{bakery.address}</p>
      </div>
      <div className="flex gap-4 items-center flex-wrap justify-center">
        <a className="ovenCta" href={bakery.directions}>
          {buttonLabel}{" "}
          <span aria-hidden className="material-symbols-outlined">
            directions
          </span>
        </a>
        <Link className="textLink" href="/iletisim">
          {linkLabel}
        </Link>
      </div>
    </section>
  );
}

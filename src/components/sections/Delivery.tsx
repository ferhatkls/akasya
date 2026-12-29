import { bakeryInfo } from "@/lib/site-pages";
import Link from "next/link";
export default async function Delivery() {
  const bakery = await bakeryInfo();
  return (
    <section className="visitBand">
      <div>
        <span className="flourLabel">Akasya’ya uğrayın</span>
        <h2>Niksar’da bizi bulun</h2>
        <p>{bakery.address}</p>
      </div>
      <div className="flex gap-4 items-center flex-wrap justify-center">
        <a className="ovenCta" href={bakery.directions}>
          Yol tarifi al{" "}
          <span aria-hidden className="material-symbols-outlined">
            directions
          </span>
        </a>
        <Link className="textLink" href="/iletisim">
          Bize ulaşın →
        </Link>
      </div>
    </section>
  );
}

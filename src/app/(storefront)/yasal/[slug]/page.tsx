import Link from "next/link";
import { notFound } from "next/navigation";
import { bakery } from "@/lib/bakery";
import { documents } from "@/lib/legal";

type Props = { params: Promise<{ slug: string }> };
async function documentFor({ params }: Props) {
  const { slug } = await params;
  return documents.find((d) => d.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  return {
    title: (await documentFor(props)).title + " · Akasya",
    robots: { index: false },
  };
}
export default async function LegalPage(props: Props) {
  const doc = await documentFor(props);
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-14">
      <Link href="/" className="text-sm underline">
        ← Ana sayfa
      </Link>
      <h1 className="font-headline text-4xl my-6">{doc.title}</h1>
      <p className="bg-light-secondary rounded-xl p-4 text-sm">
        Taslak · Bu metin demo mağaza için hazırlanmıştır. İşletme bilgileri ve
        hukuki inceleme henüz tamamlanmamıştır.
      </p>
      {doc.sections.map(([heading, body]) => (
        <section className="my-8" key={heading}>
          <h2 className="font-headline text-2xl mb-3">{heading}</h2>
          <p className="leading-7 text-[15px]">{body}</p>
        </section>
      ))}
      <hr />
      <address className="not-italic mt-6 leading-7 text-sm">
        Akasya Unlu Mamulleri
        <br />
        {bakery.address}
        <br />
        <a className="underline" href={bakery.tel}>
          {bakery.phone}
        </a>{" "}
        ·{" "}
        <Link
          className="underline"
          href={doc.slug === "iptal-iade" ? "/iletisim?konu=iade" : "/iletisim"}
        >
          {doc.slug === "iptal-iade"
            ? "İptal ve iade için iletişim"
            : "İletişim formu"}
        </Link>
      </address>
    </main>
  );
}

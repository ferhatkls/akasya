import Link from "next/link";
import { questionsForPage } from "@/lib/site-pages";
import { bakeryInfo } from "@/lib/site-pages";
import Question from "./Question";
import "./faq.css";
export const metadata = {
  title: "Sıkça Sorulan Sorular | Akasya Unlu Mamulleri",
  description:
    "Akasya Niksar mağazası, ürünler, pasta talepleri, sepet ve teslimat hakkında sıkça sorulan sorular.",
};
export default async function FAQ() {
  const [questions, bakery] = await Promise.all([
    questionsForPage(),
    bakeryInfo(),
  ]);
  return (
    <main className="mx-auto w-full max-w-4xl px-5 py-14 flex-1">
      <div className="text-center mb-10">
        <p className="text-xs tracking-widest text-[#973727] font-bold">
          AKASYA • YARDIM
        </p>
        <h1 className="mt-3 text-4xl md:text-5xl">Sıkça sorulan sorular</h1>
      </div>
      <div className="faqList space-y-3">
        {questions.map(({ question, answer, href, label }) => (
          <details
            key={question}
            className="group rounded-2xl bg-white border border-[#e7dcc5] open:bg-[#f1f3e6]"
          >
            <Question text={question} />
            <div className="px-5 pb-6 leading-7">
              <p>{answer}</p>
              {href && (
                <Link
                  href={href}
                  className="inline-block mt-3 font-semibold underline underline-offset-4"
                >
                  {label} →
                </Link>
              )}
            </div>
          </details>
        ))}
      </div>
      <section className="mt-9 text-center">
        <h2 className="text-2xl mb-2">Başka bir sorunuz mu var?</h2>
        <a className="text-[#973727] font-bold" href={bakery.tel}>
          {bakery.phone}
        </a>
      </section>
    </main>
  );
}

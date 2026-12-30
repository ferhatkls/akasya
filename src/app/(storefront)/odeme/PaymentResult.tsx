import Link from "next/link";
type Receipt = { number: string; total: string; delivery: string };
export default function PaymentResult({ receipt }: { receipt?: Receipt }) {
  return (
    <main className="customer wrap">
      <section
        className="box mx-auto max-w-xl text-center"
        aria-labelledby="result"
      >
        <div
          aria-hidden="true"
          className={`mx-auto mt-2 mb-5 grid size-20 place-items-center rounded-full ${receipt ? "bg-[#e8efd9] text-[#355438]" : "bg-[#fae8dc] text-[#98492f]"}`}
        >
          <svg
            width="42"
            height="42"
            viewBox="0 0 32 32"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={receipt ? "M6 16l7 7L26 9" : "M8 8l16 16M24 8L8 24"} />
          </svg>
        </div>
        <h1 id="result">{receipt ? "Ödeme başarılı" : "Ödeme başarısız"}</h1>
        {receipt ? (
          <>
            <p>
              Teşekkürler, siparişini aldık. Hazırlık ve kargo durumunu sipariş
              detayından takip edebilirsin.
            </p>
            <dl className="my-6 space-y-3 rounded-2xl bg-[#fff8ee] p-5 text-left">
              {[
                ["Sipariş numarası", "#" + receipt.number],
                ["Teslimat", receipt.delivery],
                ["Toplam", receipt.total],
              ].map(([key, value]) => (
                <div key={key} className="flex flex-wrap justify-between gap-2">
                  <dt>{key}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          </>
        ) : (
          <p className="mb-6">
            Ödeme işlemini tamamlayamadık. Sepetini kontrol edip tekrar
            deneyebilir veya{" "}
            <Link className="underline" href="/iletisim">
              bizimle iletişime geçebilirsin
            </Link>
            .
          </p>
        )}
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            className="cta"
            href={
              receipt
                ? "/hesabim?bolum=siparisler&siparis=" +
                  encodeURIComponent(receipt.number)
                : "/odeme"
            }
          >
            {receipt ? "Siparişimi görüntüle" : "Tekrar dene"}
          </Link>
          <Link className="pill" href={receipt ? "/urunler" : "/sepet"}>
            {receipt ? "Alışverişe devam et" : "Sepetime dön"}
          </Link>
        </div>
        <p className="mt-5 text-xs text-[#725f50]">
          iyzico Sandbox · Gerçek ödeme alınmadı.
        </p>
      </section>
    </main>
  );
}

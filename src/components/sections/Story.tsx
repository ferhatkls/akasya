import AkasyaSign from "../layout/AkasyaSign";
import Link from "next/link";
function Bakery() {
  return (
    <svg
      viewBox="0 0 330 260"
      className="shopArt"
      role="img"
      aria-label="Akasya fırınının çizimi"
    >
      <g
        stroke="#653e2c"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path fill="#fffbef" d="M51 87h228v144H51z" />
        <path fill="#dbe5bf" d="M44 84V40h235l7 44z" />
        <path fill="#fffbef" d="M53 44h219v38H53z" />
        <AkasyaSign x={94} y={48} width={138} height={31} />
        <path fill="#edf1dd" d="M66 132h111v77H66zM193 131h68v100h-68z" />
        <path fill="#fff7e4" d="M202 140h50v57h-50z" />
        <path
          d="M68 169h108M68 198h108M202 209h8M31 232h267M100 240h145M216 158l15-12m-11 21 21-17"
          fill="none"
        />
        {[0, 1, 2].map((n) => (
          <g key={n} transform={"translate(" + n * 34 + " 0)"} fill="#ecb16f">
            <path d="M72 167q-1-16 15-16t14 16zM79 153l3 6m4-7 3 6M72 197q-1-14 15-14t14 14zM82 184l4 6" />
          </g>
        ))}
        {Array.from({ length: 10 }, (_, n) => (
          <path
            key={n}
            fill={n % 2 ? "#fff7e4" : "#bb5135"}
            d={
              "M" +
              (44 + 24 * n) +
              " 84h24l" +
              (n - 4) +
              " 27v4a12.5 12.5 0 0 1-25 0v-4z"
            }
          />
        ))}
        {[33, 296].map((x) => (
          <g key={x} transform={"translate(" + x + " 183)"}>
            <path
              fill="#90bd9e"
              d="M0 18Q-28 5-17-14Q-9-17-3 0Q-11-33 0-34Q11-30 6-2Q15-23 18-9Q19 9 0 18Z"
            />
            <path fill="#e3916d" d="M-16 16h32l-6 32h-20z" />
          </g>
        ))}
        <path d="M115 33l-8-11m107 11 7-11m-58 7V12" fill="none" />
      </g>
    </svg>
  );
}
export default function Story() {
  return (
    <section className="storyBand">
      <span className="flourLabel">Bizim hikâyemiz</span>
      <h2>Bengiler’in mahalle fırını</h2>
      <div className="storyGrid">
        <div>
          <h3>Ekşi maya</h3>
          <p>Ekmeğin lezzeti, hamurun dinlendiği saatlerde başlar.</p>
          <h3>Taş fırın</h3>
          <p>
            Sofrada ekmeği böldüğünüzde duyduğunuz o çıtırtı, taş fırından
            gelir.
          </p>
        </div>
        <Bakery />
        <div>
          <h3>El açması börekler</h3>
          <p>Kat kat açılan yufkalar, kahvaltıda çayın yanına hazır.</p>
          <h3>Tatlı molalar</h3>
          <p>Bir kutu kurabiyeden kutlama pastasına, paylaştıkça güzel.</p>
        </div>
      </div>
      <Link className="textLink" href="/hakkimizda">
        Akasya’yı tanıyın →
      </Link>
    </section>
  );
}

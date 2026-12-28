"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
const slides = [
  {
    tag: "Niksar • Tokat",
    title: "Fırından sıcak,",
    accent: "sofrada taze.",
    text: "Taş fırın ekmekleri, çıtır simitler ve el açması böreklerle kahvaltıya yer açın.",
    image: "/images/products/simit/susamli-simit.webp",
    alt: "Çay ve susamlı simitlerle kahvaltı sofrası",
    href: "/urunler",
    button: "Ürünleri keşfet",
  },
  {
    tag: "Taş fırından",
    title: "Çıtır kabuk,",
    accent: "yumuşak iç.",
    text: "Bir dilim ekmeğin kokusuyla başlayan sabahlar için ekşi mayalı ekmeklerimizi keşfedin.",
    image: "/images/products/ekmek/koy-ekmegi.webp",
    alt: "Unlu tezgâhta ekşi mayalı köy ekmeği",
    href: "/urunler?kategori=ekmek",
    button: "Ekmeklere göz at",
  },
  {
    tag: "Akasya pastanesi",
    title: "Kutlamaya",
    accent: "tatlı bir dilim.",
    text: "Doğum günleri, aile buluşmaları ve birlikte kesilen ilk dilimin hatırına…",
    image: "/images/products/pasta/kayisili-pasta.webp",
    alt: "Meyvelerle süslenmiş kutlama pastası",
    href: "/urunler?kategori=pasta",
    button: "Pastaları incele",
  },
];
export default function Hero() {
  const [i, set] = useState(0);
  const start = useRef<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [reading, setReading] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPaused(motion.matches);
    sync();
    motion.addEventListener("change", sync);
    return () => motion.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (paused || reading) return;
    let timer: number;
    function schedule() {
      window.clearTimeout(timer);
      if (!document.hidden) {
        timer = window.setTimeout(() => set((i + 1) % slides.length), 6000);
      }
    }
    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [i, paused, reading]);
  return (
    <section
      className="ovenHero"
      aria-label="Fırından seçmeler"
      aria-roledescription="Slayt gösterisi"
    >
      <div className="ovenInner">
        <div
          className="ovenCopy"
          aria-live={paused ? "polite" : "off"}
          onFocus={() => setReading(true)}
          onBlur={() => setReading(false)}
        >
          {slides.map((s, n) => (
            <div className="ovenPanel" key={s.image} inert={i !== n}>
              <span className="flourLabel">{s.tag}</span>
              <h1>
                {s.title}
                <br />
                <em>{s.accent}</em>
              </h1>
              <p>{s.text}</p>
              <Link className="ovenCta" href={s.href}>
                {s.button}
                <span aria-hidden className="material-symbols-outlined">
                  arrow_forward
                </span>
              </Link>
            </div>
          ))}
        </div>
        <div
          className="ovenPhoto"
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            start.current = e.clientX;
          }}
          onLostPointerCapture={() => {
            start.current = null;
          }}
          onPointerUp={(e) => {
            if (start.current === null || !e.isPrimary) return;
            const dx = e.clientX - start.current;
            if (Math.abs(dx) > 40)
              set((i + (dx < 0 ? 1 : -1) + slides.length) % slides.length);
          }}
        >
          <div className="arch">
            {slides.map((s, n) => (
              <Image
                key={s.image}
                draggable={false}
                priority={n === 0}
                loading={n === 0 ? undefined : "eager"}
                aria-hidden={n !== i}
                src={s.image}
                alt={s.alt}
                fill
                sizes="(max-width:720px) 94vw, 52vw"
                className="object-cover"
              />
            ))}
          </div>
        </div>
        <div className="ovenIndicators">
          <button
            className="ovenStep"
            aria-label="Önceki görsel"
            onClick={() => set((i + slides.length - 1) % slides.length)}
          >
            <span aria-hidden className="material-symbols-outlined">
              chevron_left
            </span>
          </button>
          {slides.map((v, n) => (
            <button
              className="crumb"
              onKeyDown={(e) => {
                if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
                e.preventDefault();
                const next =
                  (n + (e.key === "ArrowRight" ? 1 : -1) + slides.length) %
                  slides.length;
                set(next);
                e.currentTarget.parentElement
                  ?.querySelectorAll<HTMLButtonElement>(".crumb")
                  [next]?.focus();
              }}
              aria-current={n === i}
              aria-label={v.tag}
              key={v.tag}
              onClick={() => set(n)}
            />
          ))}
          <button
            className="ovenStep"
            aria-label="Sonraki görsel"
            onClick={() => set((i + 1) % slides.length)}
          >
            <span aria-hidden className="material-symbols-outlined">
              chevron_right
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}

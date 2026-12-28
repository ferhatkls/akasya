import type { SVGProps } from "react";

// The two outer A shapes frame the smaller letters on the shop sign.
export default function AkasyaSign(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 330 73"
      role="img"
      aria-label="Akasya Unlu Mamulleri"
      fill="#be2919"
      stroke="none"
      {...props}
    >
      <path d="M50 0H39C3 0-11 43 10 73L23 64Q17 56 17 43H34V64H50V17H34V29H19Q24 14 40 14H50Z" />
      <path d="M72 3H85V48H72ZM86 21L95 3H109L98 25L109 48H95L86 30Z" />
      <path d="M126 3H134Q156 3 161 22H148Q145 13 133 13H126ZM126 15H138V24H162Q164 42 158 54L147 49Q151 43 150 34H138V48H126Z" />
      <path d="M211 3H195C185 3 181 14 188 22L202 38H185V48H203C214 48 218 37 211 29L197 13H211Z" />
      <path d="M228 3H242L247 17L253 3H266L253 29V48H241V29Z" />
      <path
        transform="translate(330 0) scale(-1 1)"
        d="M50 0H39C3 0-11 43 10 73L23 64Q17 56 17 43H34V64H50V17H34V29H19Q24 14 40 14H50Z"
      />
      <text
        x="165"
        y="71"
        textAnchor="middle"
        fontFamily="Poppins, sans-serif"
        fontSize="19"
        fontWeight="800"
        textLength="214"
        lengthAdjust="spacingAndGlyphs"
        fill="var(--sign-caption, #233e30)"
      >
        UNLU MAMULLERİ
      </text>
    </svg>
  );
}

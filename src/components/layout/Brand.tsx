import Image from "next/image";

export default function Brand({ inverse = false }: { inverse?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Image
        src="/images/logo/akasya.svg"
        alt=""
        width={54}
        height={54}
        className="max-md:w-10"
      />

      <span className={inverse ? "text-cream" : "text-[#922f22]"}>
        <span className="block font-headline text-[31px] max-md:text-[25px] font-bold leading-none tracking-tight">
          Akasya
        </span>
        <span className="block mt-1 font-semibold text-[9px] max-md:text-[7px] tracking-[.14em] leading-none">
          UNLU MAMULLERİ
        </span>
      </span>
    </span>
  );
}

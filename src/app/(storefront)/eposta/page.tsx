import { notFound } from "next/navigation";
import Complete from "./Complete";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ islem?: string; next?: string }>;
}) {
  const { islem, next } = await searchParams;
  if (!islem || !["register", "verify", "reset", "change"].includes(islem))
    notFound();
  return (
    <Complete
      mode={islem}
      next={
        next === "iletisim" || next === "odeme" || next === "favoriler"
          ? next
          : "hesabim"
      }
    />
  );
}

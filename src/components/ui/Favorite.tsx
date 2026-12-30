import Link from "next/link";
import { customer, favoriteIds } from "@/lib/customer";
import { toggleFavorite } from "@/app/actions/customer";
export default async function Favorite({ id }: { id: string }) {
  const user = await customer(),
    saved = (await favoriteIds()).has(id);
  const icon = (
    <span
      aria-hidden
      className="material-symbols-outlined text-xl"
      style={{ fontVariationSettings: saved ? "'FILL' 1" : "'FILL' 0" }}
    >
      favorite
    </span>
  );
  const cls =
    "grid place-items-center rounded-full bg-cream w-10 h-10 border border-light-outline-variant hover:bg-soft-mint";
  return user ? (
    <form action={toggleFavorite}>
      <input type="hidden" name="id" value={id} />
      <button
        className={cls}
        aria-pressed={saved}
        aria-label={saved ? "Favorilerden kaldır" : "Favorilere ekle"}
        name="remove"
        value={saved ? "yes" : "no"}
      >
        {icon}
      </button>
    </form>
  ) : (
    <Link
      href="/giris?next=favoriler"
      aria-label="Favoriler için giriş yap"
      className={cls}
    >
      {icon}
    </Link>
  );
}

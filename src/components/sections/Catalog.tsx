import Link from "next/link";
import { ProductsList } from "@/data/products";
export default function Catalog({ category }: { category: string }) {
  return [
    "",
    "ekmek",
    "simit-pogaca",
    "borek",
    "pasta",
    "tatli",
    "kurabiye",
  ].map((id, i) => (
    <li key={id}>
      <Link
        className="block px-3 py-2 rounded-md hover:bg-cream aria-current:bg-soft-mint text-label-md"
        aria-current={id === category ? "page" : undefined}
        href={"/urunler" + (id ? "?kategori=" + id : "")}
        scroll={false}
      >
        {
          [
            "Tümü",
            "Ekmek",
            "Simit & Poğaça",
            "Börek",
            "Pasta",
            "Tatlı",
            "Kurabiye",
          ][i]
        }{" "}
        ({ProductsList.filter((p) => !id || p.category === id).length})
      </Link>
    </li>
  ));
}

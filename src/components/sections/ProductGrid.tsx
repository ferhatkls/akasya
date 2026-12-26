import ProductCard from "@/components/ui/ProductCard";
import type { Product } from "@/types/product";
export default function ProductGrid({
  items,
  mode,
}: {
  items: Product[];
  mode: string;
}) {
  return items.map((p) => <ProductCard key={p.name} p={p} mode={mode} />);
}

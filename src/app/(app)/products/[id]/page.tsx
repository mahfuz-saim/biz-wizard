import { ProductDetailPage } from "@/components/DetailPages";
import { products } from "@/data/products";

export const dynamicParams = false;

// Pre-build a page for every demo product. Products added during a session open in a sheet instead.
export function generateStaticParams() {
  return products.map((p) => ({ id: p.id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProductDetailPage id={id} />;
}

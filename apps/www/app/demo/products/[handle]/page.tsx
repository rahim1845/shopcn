import { notFound } from "next/navigation";
import { productByHandle, products } from "../../lib/catalog";
import { ProductDetail } from "./product-detail";

export function generateStaticParams() {
  return products.map((p) => ({ handle: p.handle }));
}

export const dynamicParams = false;

export default async function ProductPage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const product = productByHandle(handle);
  if (!product) notFound();
  return <ProductDetail product={product} />;
}

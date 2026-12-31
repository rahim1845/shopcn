import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { productByHandle, products } from "../../lib/catalog";
import { ProductDetail } from "./product-detail";

export function generateStaticParams() {
  return products.map((p) => ({ handle: p.handle }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }): Promise<Metadata> {
  const product = productByHandle((await params).handle);
  return product ? { title: product.title, description: product.description } : {};
}

export default async function ProductPage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const product = productByHandle(handle);
  if (!product) notFound();
  return <ProductDetail key={product.id} product={product} />;
}

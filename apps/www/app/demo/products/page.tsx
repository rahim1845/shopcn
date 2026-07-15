import { ProductsClient } from "./products-client";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const { category, q } = await searchParams;
  const initialCategory = category ?? null;
  const query = q ?? "";
  // Key by category+query so navigating to a new category/search remounts the
  // client with fresh filter state — no set-state-in-effect needed.
  return <ProductsClient key={`${initialCategory}:${query}`} initialCategory={initialCategory} query={query} />;
}

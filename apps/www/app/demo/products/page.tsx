import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductsClient } from "./products-client";

export const metadata: Metadata = { title: "Shop all" };

export default function ProductsPage() {
  return (
    <Suspense
      fallback={<div className="mx-auto max-w-6xl px-4 py-16 text-sm text-muted-foreground">Loading products…</div>}
    >
      <ProductsClient />
    </Suspense>
  );
}

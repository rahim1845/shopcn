"use client";

/**
 * Saved items (wishlist) — the view the wishlist-toggle was writing to all
 * along. Reads `savedIds` from shared state (persisted to localStorage) and
 * renders them through the same product-grid used everywhere else.
 */

import Link from "next/link";
import { Breadcrumbs } from "@/registry/breadcrumbs/breadcrumbs";
import { ProductGrid } from "@/registry/product-grid/product-grid";
import { products, secondPhoto } from "../lib/catalog";
import { useStore } from "../lib/store";

export default function SavedRoute() {
  const { ready, savedIds } = useStore();
  // Preserve the order items were saved in.
  const saved = savedIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is (typeof products)[number] => Boolean(p));

  if (!ready) return <div aria-busy="true" className="min-h-[70vh]" />;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs
        className="mb-4"
        items={[
          { label: "Home", href: "/demo" },
          { label: "Saved" },
        ]}
      />

      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Saved items</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {saved.length > 0
            ? `${saved.length} item${saved.length === 1 ? "" : "s"} you've saved for later.`
            : "Tap the heart on any product to save it here for later."}
        </p>
      </div>

      {saved.length > 0 ? (
        <ProductGrid
          hoverImage={secondPhoto}
          products={saved}
          hrefBase="/demo/products"
          columns={{ mobile: 2, desktop: 3 }}
          totalCount={saved.length}
        />
      ) : (
        <div className="rounded-lg border border-dashed border-border py-16 text-center">
          <p className="text-sm text-muted-foreground">Nothing saved yet.</p>
          <Link
            href="/demo/products"
            className="mt-6 inline-flex rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Browse products
          </Link>
        </div>
      )}
    </div>
  );
}

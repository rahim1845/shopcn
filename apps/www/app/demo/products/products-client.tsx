"use client";

/**
 * Product listing — breadcrumbs + filter-panel + sort-dropdown + product-grid
 * + pagination-load-more. Facet + sort state lives in the URL query string, so
 * filtered views are shareable, bookmarkable, and survive refresh (consistent
 * with search's ?q= and the nav's ?category=). Memoization is left to the
 * React Compiler.
 */

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { FilterSelection } from "@/registry/filter-panel/filter-panel";
import { Breadcrumbs } from "@/registry/breadcrumbs/breadcrumbs";
import { FilterPanel } from "@/registry/filter-panel/filter-panel";
import { PaginationLoadMore } from "@/registry/pagination-load-more/pagination-load-more";
import { ProductGrid } from "@/registry/product-grid/product-grid";
import { SortDropdown } from "@/registry/sort-dropdown/sort-dropdown";
import { categories, categoryById, products } from "../lib/catalog";
import type { DemoProduct } from "../lib/catalog";

const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
  { value: "newest", label: "Newest" },
];

const PAGE_SIZE = 6;
const FACET_GROUPS = ["category", "availability"] as const;

const isAvailable = (p: DemoProduct) => p.variants.some((v) => v.availableForSale);

function matches(p: DemoProduct, selected: FilterSelection, query: string): boolean {
  const cats = selected.category ?? [];
  if (cats.length > 0 && !cats.includes(p.categoryId)) return false;
  if ((selected.availability ?? []).includes("in_stock") && !isAvailable(p)) return false;
  if (query && !`${p.title} ${p.description ?? ""} ${p.vendor ?? ""}`.toLowerCase().includes(query.toLowerCase())) {
    return false;
  }
  return true;
}

/** URL search params → filter selection. */
function selectionFromParams(params: URLSearchParams): FilterSelection {
  const selected: FilterSelection = {};
  for (const group of FACET_GROUPS) {
    const raw = params.get(group);
    if (raw) selected[group] = raw.split(",").filter(Boolean);
  }
  return selected;
}

export function ProductsClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const query = searchParams.get("q") ?? "";
  const sort = searchParams.get("sort") ?? "featured";
  const selected = selectionFromParams(searchParams);
  const [shown, setShown] = React.useState(PAGE_SIZE);

  // Rebuild the whole query string from a next selection/sort and navigate.
  const pushState = (nextSelected: FilterSelection, nextSort: string) => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (nextSort !== "featured") params.set("sort", nextSort);
    for (const group of FACET_GROUPS) {
      const values = nextSelected[group];
      if (values && values.length > 0) params.set(group, values.join(","));
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    setShown(PAGE_SIZE);
  };

  const filtered = [...products.filter((p) => matches(p, selected, query))];
  if (sort === "price-asc") filtered.sort((a, b) => a.priceRange.min.amount - b.priceRange.min.amount);
  else if (sort === "price-desc") filtered.sort((a, b) => b.priceRange.min.amount - a.priceRange.min.amount);
  else if (sort === "rating") filtered.sort((a, b) => (b.rating?.average ?? 0) - (a.rating?.average ?? 0));
  else if (sort === "newest") filtered.reverse();

  // Facet counts: for each option, count products matching the OTHER filters.
  const countWith = (patch: FilterSelection) =>
    products.filter((p) => matches(p, { ...selected, ...patch }, query)).length;

  const filterGroups = [
    {
      id: "category",
      label: "Category",
      options: categories.map((c) => ({ value: c.id, label: c.label, count: countWith({ category: [c.id] }) })),
    },
    {
      id: "availability",
      label: "Availability",
      options: [{ value: "in_stock", label: "In stock", count: countWith({ availability: ["in_stock"] }) }],
    },
  ];

  const singleCategory = selected.category?.length === 1 ? categoryById(selected.category[0]!) : undefined;
  const crumbs = [
    { label: "Home", href: "/demo" },
    { label: "Shop", href: "/demo/products" },
    ...(singleCategory ? [{ label: singleCategory.label }] : []),
  ];

  const visible = filtered.slice(0, shown);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs items={crumbs} className="mb-4" />
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {singleCategory ? singleCategory.label : query ? `Results for "${query}"` : "Shop all"}
          </h1>
          {singleCategory ? <p className="mt-1 text-sm text-muted-foreground">{singleCategory.blurb}</p> : null}
        </div>
        <SortDropdown options={SORTS} value={sort} onChange={(next) => pushState(selected, next)} />
      </div>

      <div className="grid gap-8 md:grid-cols-[14rem_1fr]">
        <aside className="md:sticky md:top-20 md:h-fit">
          <FilterPanel groups={filterGroups} selected={selected} onChange={(next) => pushState(next, sort)} />
        </aside>

        <div className="flex flex-col gap-8">
          <ProductGrid
            products={visible}
            hrefBase="/demo/products"
            columns={{ mobile: 2, desktop: 3 }}
            totalCount={filtered.length}
            emptyAction={
              <button
                onClick={() => pushState({}, sort)}
                className="rounded-md border border-input px-3 py-1.5 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Clear filters
              </button>
            }
          />
          {filtered.length > PAGE_SIZE ? (
            <PaginationLoadMore
              shownCount={visible.length}
              totalCount={filtered.length}
              onLoadMore={() => setShown((n) => n + PAGE_SIZE)}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}

"use client";

/**
 * Product listing — breadcrumbs + filter-panel + sort-dropdown + product-grid
 * + pagination-load-more. Facet + sort state lives in the URL query string, so
 * filtered views are shareable, bookmarkable, and survive refresh (consistent
 * with search's ?q= and the nav's ?category=). Memoization is left to the
 * React Compiler.
 */

import * as React from "react";
import { cn } from "@/lib/utils";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { FilterSelection } from "@/registry/filter-panel/filter-panel";
import { Breadcrumbs } from "@/registry/breadcrumbs/breadcrumbs";
import { FilterPanel } from "@/registry/filter-panel/filter-panel";
import { PriceRangeSlider } from "@/registry/price-range-slider/price-range-slider";
import type { PriceBounds } from "@/registry/price-range-slider/price-range-slider";
import { PaginationLoadMore } from "@/registry/pagination-load-more/pagination-load-more";
import { ProductGrid } from "@/registry/product-grid/product-grid";
import { SortDropdown } from "@/registry/sort-dropdown/sort-dropdown";
import { categories, categoryById, products, secondPhoto } from "../lib/catalog";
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

const PRICES = products.map((p) => p.priceRange.min.amount);
const PRICE_MIN = Math.min(...PRICES);
const PRICE_MAX = Math.max(...PRICES);
const BARS = 10;

/** ?price=14-98 in whole dollars; anything else means no limit. */
function priceFromParams(params: URLSearchParams): PriceBounds {
  const found = /^(\d+)-(\d+)$/.exec(params.get("price") ?? "");
  if (!found) return [PRICE_MIN, PRICE_MAX];
  const clamp = (dollars: string) => Math.min(PRICE_MAX, Math.max(PRICE_MIN, Number(dollars) * 100));
  const bounds = [clamp(found[1]!), clamp(found[2]!)].sort((a, b) => a - b);
  return [bounds[0]!, bounds[1]!];
}

const isAvailable = (p: DemoProduct) => p.variants.some((v) => v.availableForSale);

function matches(p: DemoProduct, selected: FilterSelection, query: string, price?: PriceBounds): boolean {
  if (price && (p.priceRange.min.amount < price[0] || p.priceRange.min.amount > price[1])) return false;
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
  const price = priceFromParams(searchParams);
  const [shown, setShown] = React.useState(PAGE_SIZE);

  // Rebuild the whole query string from a next selection/sort and navigate.
  const pushState = (nextSelected: FilterSelection, nextSort: string, nextPrice: PriceBounds = price) => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (nextSort !== "featured") params.set("sort", nextSort);
    for (const group of FACET_GROUPS) {
      const values = nextSelected[group];
      if (values && values.length > 0) params.set(group, values.join(","));
    }
    if (nextPrice[0] > PRICE_MIN || nextPrice[1] < PRICE_MAX) {
      params.set("price", `${Math.floor(nextPrice[0] / 100)}-${Math.ceil(nextPrice[1] / 100)}`);
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    setShown(PAGE_SIZE);
  };

  const filtered = [...products.filter((p) => matches(p, selected, query, price))];
  if (sort === "price-asc") filtered.sort((a, b) => a.priceRange.min.amount - b.priceRange.min.amount);
  else if (sort === "price-desc") filtered.sort((a, b) => b.priceRange.min.amount - a.priceRange.min.amount);
  else if (sort === "rating") filtered.sort((a, b) => (b.rating?.average ?? 0) - (a.rating?.average ?? 0));
  else if (sort === "newest") filtered.reverse();

  // Facet counts: for each option, count products matching the OTHER filters.
  const countWith = (patch: FilterSelection) =>
    products.filter((p) => matches(p, { ...selected, ...patch }, query, price)).length;

  const histogram = Array.from({ length: BARS }, () => 0);
  for (const p of products) {
    if (!matches(p, selected, query)) continue;
    const share = (p.priceRange.min.amount - PRICE_MIN) / (PRICE_MAX - PRICE_MIN);
    histogram[Math.min(BARS - 1, Math.floor(share * BARS))]! += 1;
  }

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

  // Phones start with the products; the filters open on request.
  const [filtersOpen, setFiltersOpen] = React.useState(false);
  const narrowed = price[0] > PRICE_MIN || price[1] < PRICE_MAX;
  const activeFilters = Object.values(selected).flat().length + (narrowed ? 1 : 0);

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

      <div className="grid gap-6 md:gap-8 md:grid-cols-[14rem_1fr]">
        <aside aria-label="Filters" className="md:sticky md:top-20 md:h-fit">
          <button
            type="button"
            aria-expanded={filtersOpen}
            aria-controls="shop-filters"
            onClick={() => setFiltersOpen((open) => !open)}
            className="flex h-11 w-full items-center justify-between rounded-md border border-input px-4 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
          >
            {activeFilters > 0 ? `Filters (${activeFilters})` : "Filters"}
            <span aria-hidden="true">{filtersOpen ? "−" : "+"}</span>
          </button>
          <div id="shop-filters" className={cn("max-md:pt-5", !filtersOpen && "max-md:hidden")}>
          <FilterPanel groups={filterGroups} selected={selected} onChange={(next) => pushState(next, sort)} />
          <h2 className="mb-3 mt-5 text-sm font-medium">Price</h2>
          <PriceRangeSlider
            min={PRICE_MIN}
            max={PRICE_MAX}
            value={price}
            step={100}
            histogram={histogram}
            resultCount={filtered.length}
            onChange={(next) => pushState(selected, sort, next)}
          />
          </div>
        </aside>

        <div className="flex flex-col gap-8">
          <h2 className="sr-only">Products</h2>
          <ProductGrid
            hoverImage={secondPhoto}
            products={visible}
            hrefBase="/demo/products"
            columns={{ mobile: 2, desktop: 3 }}
            totalCount={filtered.length}
            emptyAction={
              <button
                onClick={() => pushState({}, sort, [PRICE_MIN, PRICE_MAX])}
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

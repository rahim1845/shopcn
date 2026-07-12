"use client";

/**
 * Field Supply storefront — assembled ONLY from shopcn registry components
 * (variant-selector, price, add-to-cart-button, cart-drawer, product-card)
 * plus plain layout markup. Restyled entirely by app/demo/brand.json.
 */

import * as React from "react";
import Link from "next/link";
import type { Cart, LineItem, Variant } from "@shopcn/types";
import { AddToCartButton } from "@/registry/add-to-cart-button/add-to-cart-button";
import { CartDrawer } from "@/registry/cart-drawer/cart-drawer";
import { Price } from "@/registry/price/price";
import { ProductCard } from "@/registry/product-card/product-card";
import { VariantSelector } from "@/registry/variant-selector/variant-selector";
import { catalog, featured, featuredSwatches } from "./catalog";

function upsertLine(lines: LineItem[], variant: Variant): LineItem[] {
  const existing = lines.find((l) => l.variantId === variant.id);
  if (existing) {
    return lines.map((l) =>
      l.variantId === variant.id
        ? {
            ...l,
            quantity: l.quantity + 1,
            lineTotal: { ...l.unitPrice, amount: l.unitPrice.amount * (l.quantity + 1) },
          }
        : l
    );
  }
  return [
    ...lines,
    {
      id: `line_${variant.id}`,
      productId: featured.id,
      variantId: variant.id,
      title: featured.title,
      variantTitle: variant.title,
      image: featured.images[0],
      quantity: 1,
      unitPrice: variant.price.current,
      compareAtUnitPrice: variant.price.compareAt,
      lineTotal: variant.price.current,
    },
  ];
}

export default function Store() {
  const [lines, setLines] = React.useState<LineItem[]>([]);
  const [cartOpen, setCartOpen] = React.useState(false);
  const [selected, setSelected] = React.useState<Variant | null>(null);

  const cart: Cart = React.useMemo(() => {
    const subtotal = lines.reduce((sum, l) => sum + l.unitPrice.amount * l.quantity, 0);
    return {
      id: "demo",
      lines,
      totalQuantity: lines.reduce((sum, l) => sum + l.quantity, 0),
      cost: {
        subtotal: { amount: subtotal, currencyCode: "USD" },
        total: { amount: subtotal, currencyCode: "USD" },
      },
    };
  }, [lines]);

  const addToCart = async (variant: Variant) => {
    await new Promise((r) => setTimeout(r, 350)); // simulated request
    setLines((prev) => upsertLine(prev, variant));
    setCartOpen(true);
  };

  return (
    <div className="mx-auto max-w-5xl px-4">
      <div className="flex items-center justify-between border-b border-border py-2 text-xs text-muted-foreground">
        <span>
          Demo store: every component below is installed from the registry;
          the whole look comes from one brand.json.
        </span>
        <Link href="/" className="shrink-0 underline underline-offset-4">
          ← shopcn docs
        </Link>
      </div>

      <header className="flex items-center justify-between border-b border-border py-4">
        <p className="text-lg font-semibold tracking-tight">Field Supply</p>
        <CartDrawer
          cart={cart}
          open={cartOpen}
          onOpenChange={setCartOpen}
          trigger={
            <button className="rounded-md border border-input px-3 py-1.5 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              Cart ({cart.totalQuantity})
            </button>
          }
          onQuantityChange={(lineId, quantity) =>
            setLines((prev) => prev.map((l) => (l.id === lineId ? { ...l, quantity } : l)))
          }
          onRemove={(lineId) => setLines((prev) => prev.filter((l) => l.id !== lineId))}
          onCheckout={() => setCartOpen(false)}
          className="demo-theme"
        />
      </header>

      <section className="grid gap-8 py-10 md:grid-cols-2">
        <img
          src={featured.images[0]!.src}
          alt={featured.images[0]!.alt}
          className="w-full rounded-lg border border-border object-cover"
        />
        <div className="flex flex-col gap-5">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{featured.title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{featured.description}</p>
          </div>
          <Price value={selected ? selected.price : featured.priceRange} className="text-xl" />
          <VariantSelector
            product={featured}
            swatchColors={featuredSwatches}
            onVariantChange={(variant) => setSelected(variant)}
          />
          <AddToCartButton variant={selected} onAdd={addToCart} />
        </div>
      </section>

      <section className="border-t border-border py-10">
        <h2 className="mb-6 text-lg font-semibold tracking-tight">Everything else</h2>
        <ul className="grid list-none grid-cols-2 gap-x-4 gap-y-8 p-0 md:grid-cols-3">
          {catalog
            .filter((p) => p.id !== featured.id)
            .map((product) => (
              <li key={product.id}>
                <ProductCard product={product} hrefBase="#" href={`#${product.handle}`} />
              </li>
            ))}
        </ul>
      </section>

      <footer className="border-t border-border py-8 text-xs text-muted-foreground">
        Field Supply is a fictional store demonstrating shopcn. Built entirely
        from registry components; restyled from one brand.json.
      </footer>
    </div>
  );
}

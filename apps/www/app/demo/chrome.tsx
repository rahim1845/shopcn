"use client";

/**
 * Persistent storefront chrome: announcement bar, store header (nav + search +
 * cart), the cart drawer wired to shared state, and the trust footer. Wraps
 * every page under /demo.
 */

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnnouncementBar } from "@/registry/announcement-bar/announcement-bar";
import { CartDrawer } from "@/registry/cart-drawer/cart-drawer";
import { SearchBar } from "@/registry/search-bar/search-bar";
import { StoreNav } from "@/registry/store-nav/store-nav";
import { TrustBadges } from "@/registry/trust-badges/trust-badges";
import { categories } from "./lib/catalog";
import { useStore } from "./lib/store";

const NAV_LINKS = [
  { label: "Shop all", href: "/demo/products" },
  ...categories.map((c) => ({ label: c.label, href: `/demo/products?category=${c.id}` })),
];

const TRUST_ITEMS = [
  { id: "shipping", label: "Free shipping over $75", description: "Carbon-neutral, every order" },
  { id: "returns", label: "30-day returns", description: "No questions asked" },
  { id: "repairs", label: "Repaired, not replaced", description: "At-cost repairs for life" },
  { id: "secure", label: "Secure checkout", description: "Encrypted end to end" },
];

export function Chrome({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { cart, cartOpen, setCartOpen, setQuantity, removeLine, updatingLineIds } = useStore();
  const [announceDismissed, setAnnounceDismissed] = React.useState(false);

  return (
    <div className="flex min-h-screen flex-col">
      {!announceDismissed ? (
        <AnnouncementBar
          message="Free carbon-neutral shipping on orders over $75."
          linkLabel="Shop new arrivals"
          href="/demo/products"
          onDismiss={() => setAnnounceDismissed(true)}
        />
      ) : null}

      <StoreNav
        storeName="Field Supply"
        homeHref="/demo"
        links={NAV_LINKS}
        activeHref={pathname === "/demo" ? "/demo" : undefined}
        cartCount={cart.totalQuantity}
        onCartClick={() => router.push("/demo/cart")}
        searchSlot={
          <div className="hidden w-56 sm:block">
            <SearchBar
              onSearch={(q) => router.push(`/demo/products?q=${encodeURIComponent(q)}`)}
            />
          </div>
        }
      />

      <main className="flex-1">{children}</main>

      <footer className="mt-16 border-t border-border bg-muted/30">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <TrustBadges items={TRUST_ITEMS} className="mb-10" />
          <div className="flex flex-col gap-4 border-t border-border pt-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p className="font-semibold text-foreground">Field Supply</p>
            <p>
              A fictional store demonstrating{" "}
              <a href="/" className="underline underline-offset-4 hover:text-foreground">
                shopcn
              </a>
              . Every element is a registry component; the whole look comes from one brand.json.
            </p>
          </div>
        </div>
      </footer>

      <CartDrawer
        cart={cart}
        open={cartOpen}
        onOpenChange={setCartOpen}
        updatingLineIds={updatingLineIds}
        onQuantityChange={setQuantity}
        onRemove={removeLine}
        onCheckout={() => {
          setCartOpen(false);
          router.push("/demo/checkout");
        }}
        className="demo-theme"
      />
    </div>
  );
}

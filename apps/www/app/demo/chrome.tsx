"use client";

/**
 * Persistent storefront chrome: announcement bar, store header (nav + search +
 * saved + cart), the cart drawer wired to shared state, and a real footer with
 * Shop / Help wayfinding. Wraps every page under /demo.
 */

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnnouncementBar } from "@/registry/announcement-bar/announcement-bar";
import { CartDrawer } from "@/registry/cart-drawer/cart-drawer";
import { CartToast } from "@/registry/cart-toast/cart-toast";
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

// Footer wayfinding. Help exists so post-purchase / support tasks have a front
// door — the storefront no longer dead-ends at the order confirmation.
const FOOTER_COLUMNS = [
  {
    heading: "Shop",
    links: [
      { label: "Shop all", href: "/demo/products" },
      ...categories.map((c) => ({ label: c.label, href: `/demo/products?category=${c.id}` })),
    ],
  },
  {
    heading: "Help",
    links: [
      { label: "Track order", href: "/demo/order" },
      { label: "Shipping & returns", href: "/demo/help/shipping-returns" },
      { label: "Contact us", href: "/demo/help/contact" },
      { label: "Help center", href: "/demo/help" },
    ],
  },
];

export function Chrome({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { cart, savedIds, cartOpen, setCartOpen, setQuantity, removeLine, updatingLineIds, toast, dismissToast, undoAdd } =
    useStore();
  const [announceDismissed, setAnnounceDismissed] = React.useState(false);
  const savedCount = savedIds.length;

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
        accountSlot={
          <Link
            href="/demo/saved"
            aria-label={`Saved items, ${savedCount} item${savedCount === 1 ? "" : "s"}`}
            className="relative rounded-md border border-input px-3 py-1.5 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span aria-hidden="true">Saved</span>
            {savedCount > 0 ? (
              <span
                aria-hidden="true"
                className="absolute -end-1.5 -top-1.5 inline-flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground"
              >
                {savedCount}
              </span>
            ) : null}
          </Link>
        }
        searchSlot={
          <div className="hidden w-64 lg:block xl:w-72">
            <SearchBar
              onSearch={(q) => router.push(`/demo/products?q=${encodeURIComponent(q)}`)}
            />
          </div>
        }
      />

      {/* The nav has no room for search below lg, so it gets its own row. */}
      <div className="border-b border-border px-4 py-2.5 lg:hidden">
        <SearchBar onSearch={(q) => router.push(`/demo/products?q=${encodeURIComponent(q)}`)} />
      </div>

      <main className="flex-1">{children}</main>

      <footer className="mt-16 border-t border-border bg-muted/30">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <TrustBadges items={TRUST_ITEMS} className="mb-10" />

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-8 border-t border-border pt-8 sm:grid-cols-4"
          >
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.heading}>
                <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-foreground">
                  {col.heading}
                </h2>
                <ul className="flex list-none flex-col gap-2 p-0">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="col-span-2 sm:col-span-2">
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-foreground">
                Field Supply
              </h2>
              <p className="max-w-xs text-sm text-muted-foreground">
                A fictional store demonstrating{" "}
                <a href="/" className="underline underline-offset-4 hover:text-foreground">
                  shopcn
                </a>
                . Every element is a registry component; the whole look comes from one brand.json.
              </p>
            </div>
          </nav>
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

      {/* Clears the sticky buy bar on phones. */}
      <CartToast
        item={toast}
        onDismiss={dismissToast}
        onUndo={undoAdd}
        cartHref="/demo/cart"
        className="max-sm:bottom-20"
      />
    </div>
  );
}

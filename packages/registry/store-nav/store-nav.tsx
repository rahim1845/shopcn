"use client";

/**
 * store-nav — store header shell. Contract in ./context.json.
 */

import * as React from "react";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  nav: "Store",
  menu: "Menu",
  cartShort: "Cart",
  cart: (count: number) => `Cart, ${count} item${count === 1 ? "" : "s"}`,
  cartUpdated: (count: number) => `Cart updated: ${count} item${count === 1 ? "" : "s"}`,
};

export interface StoreNavLink {
  label: string;
  href: string;
}

export interface StoreNavProps {
  storeName: string;
  homeHref?: string;
  /** Consumer logo node; falls back to the store name as text. */
  logo?: React.ReactNode;
  links?: StoreNavLink[];
  /** Current page href → aria-current. */
  activeHref?: string;
  searchSlot?: React.ReactNode;
  accountSlot?: React.ReactNode;
  /** Full custom cart trigger (e.g. cart-drawer's trigger). Wins over cartCount. */
  cartTrigger?: React.ReactNode;
  /** Built-in cart button: live count in the accessible name. */
  cartCount?: number;
  onCartClick?: () => void;
  loading?: boolean;
  labels?: Partial<typeof DEFAULT_LABELS>;
  className?: string;
}

export function StoreNav({
  storeName,
  homeHref = "/",
  logo,
  links = [],
  activeHref,
  searchSlot,
  accountSlot,
  cartTrigger,
  cartCount,
  onCartClick,
  loading = false,
  labels: labelOverrides,
  className,
}: StoreNavProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const menuId = React.useId();
  const [menuOpen, setMenuOpen] = React.useState(false);

  // Announce cart count changes politely (after the first render).
  const previousCount = React.useRef(cartCount);
  const [announcement, setAnnouncement] = React.useState("");
  React.useEffect(() => {
    if (cartCount !== undefined && previousCount.current !== undefined && cartCount !== previousCount.current) {
      setAnnouncement(labels.cartUpdated(cartCount));
    }
    previousCount.current = cartCount;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartCount]);

  if (loading) {
    return (
      <header className={cn("border-b border-border", className)}>
        <div aria-hidden="true" className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <div className="h-4 w-24 animate-pulse rounded bg-muted" />
          <div className="h-4 w-48 animate-pulse rounded bg-muted" />
          <div className="h-8 w-16 animate-pulse rounded-md bg-muted" />
        </div>
      </header>
    );
  }

  return (
    <header className={cn("border-b border-border bg-background", className)}>
      <nav aria-label={labels.nav} className="mx-auto max-w-6xl px-4">
        <div className="flex h-14 items-center gap-4">
          {links.length > 0 ? (
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-controls={menuId}
              onClick={() => setMenuOpen((open) => !open)}
              className="grid size-9 place-items-center rounded-md text-sm md:hidden hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span aria-hidden="true">☰</span>
              <span className="sr-only">{labels.menu}</span>
            </button>
          ) : null}

          <a
            href={homeHref}
            className="shrink-0 text-base font-semibold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
          >
            {logo ?? storeName}
          </a>

          {links.length > 0 ? (
            <ul className="hidden items-center gap-4 md:flex">
              {links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    aria-current={activeHref === link.href ? "page" : undefined}
                    className={cn(
                      "whitespace-nowrap text-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm",
                      activeHref === link.href
                        ? "font-medium text-foreground"
                        : "text-muted-foreground"
                    )}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}

          <div className="ms-auto flex items-center gap-2">
            {searchSlot}
            {accountSlot}
            {cartTrigger ??
              (cartCount !== undefined ? (
                <button
                  type="button"
                  aria-label={labels.cart(cartCount)}
                  onClick={onCartClick}
                  className="relative rounded-md border border-input px-3 py-1.5 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span aria-hidden="true">{labels.cartShort}</span>{" "}
                  {cartCount > 0 ? (
                    <span
                      aria-hidden="true"
                      className="absolute -end-1.5 -top-1.5 inline-flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground"
                    >
                      {cartCount}
                    </span>
                  ) : null}
                </button>
              ) : null)}
          </div>
        </div>

        {links.length > 0 ? (
          <ul id={menuId} hidden={!menuOpen} className="flex flex-col gap-1 border-t border-border py-2 md:hidden">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  aria-current={activeHref === link.href ? "page" : undefined}
                  className={cn(
                    "block rounded-md px-2 py-2 text-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    activeHref === link.href ? "font-medium" : "text-muted-foreground"
                  )}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </nav>
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </header>
  );
}

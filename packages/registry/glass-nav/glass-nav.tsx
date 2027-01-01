"use client";

/**
 * glass-nav — floating store navigation made of liquid glass.
 * Contract in ./context.json.
 */

import * as React from "react";
import { useIntensity, useLiquidIndicator } from "@/lib/motion";
import type { Intensity } from "@/lib/motion";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  nav: "Store",
  cart: (count: number) => (count === 0 ? "Cart, empty" : `Cart, ${count} ${count === 1 ? "item" : "items"}`),
};

export interface GlassNavLink {
  label: string;
  href: string;
  /** The page the shopper is on. */
  current?: boolean;
}

export interface GlassNavProps extends Omit<React.ComponentPropsWithoutRef<"header">, "children"> {
  brand: React.ReactNode;
  brandHref?: string;
  links: GlassNavLink[];
  cartCount?: number;
  cartHref?: string;
  /** Open a drawer instead of following the link. */
  onCartClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
  loading?: boolean;
  /** `calm` unless the store says otherwise; `bold` for more, `none` for still. */
  intensity?: Intensity;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

const noChange = () => () => {};
/** Only Chromium can bend what is behind an element; others get plain frost. */
const canBend = () => "userAgentData" in navigator;

export function GlassNav({
  brand,
  brandHref = "/",
  links,
  cartCount = 0,
  cartHref = "/cart",
  onCartClick,
  loading = false,
  intensity: wanted,
  labels: labelOverrides,
  className,
  style,
  ...rest
}: GlassNavProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const intensity = useIntensity(wanted);
  const filterId = `glass${React.useId().replace(/\W/g, "")}`;
  const bends = React.useSyncExternalStore(noChange, canBend, () => false) && intensity === "bold";
  const list = React.useRef<HTMLUListElement>(null);
  const drop = React.useRef<HTMLLIElement>(null);
  const [near, setNear] = React.useState<string | null>(null);
  const current = links.find((link) => link.current)?.href ?? null;
  const active = near ?? current;
  useLiquidIndicator(list, drop, loading ? null : active, intensity);

  if (loading) {
    return <div aria-hidden="true" className={cn("h-14 w-full animate-pulse rounded-full bg-muted", className)} />;
  }

  const ring = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <header
      className={cn(
        "relative flex h-14 w-full items-center gap-2 rounded-full bg-background/75 px-2 text-foreground backdrop-blur-xl backdrop-saturate-150",
        // Light catches the top edge; the lower edge stays in shade.
        "shadow-[0_8px_30px_rgb(0_0_0/0.12),inset_0_1px_0_rgb(255_255_255/0.45),inset_0_0_0_1px_rgb(255_255_255/0.14)]",
        "[@media(prefers-reduced-transparency:reduce)]:bg-background",
        className
      )}
      style={bends ? { ...style, backdropFilter: `blur(6px) url(#${filterId}) saturate(1.6)` } : style}
      {...rest}
    >
      {bends ? (
        <svg aria-hidden="true" className="absolute size-0">
          <filter id={filterId} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.008 0.02" numOctaves={2} seed={4} result="water" />
            <feDisplacementMap in="SourceGraphic" in2="water" scale={60} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      ) : null}
      <a href={brandHref} className={cn("shrink-0 rounded-full px-3 py-2 text-sm font-semibold tracking-tight", ring)}>
        {brand}
      </a>
      <nav aria-label={labels.nav} className="min-w-0 flex-1">
        <ul
          ref={list}
          onPointerLeave={() => setNear(null)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setNear(null);
          }}
          className="relative mx-auto flex w-fit max-w-full overflow-x-auto p-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <li ref={drop} aria-hidden="true" role="presentation" className="absolute inset-y-0.5 left-0 rounded-full bg-foreground/10 opacity-0" />
          {links.map((link) => (
            <li key={link.href} data-active={active === link.href} className="relative shrink-0">
              <a
                href={link.href}
                aria-current={link.current ? "page" : undefined}
                onPointerEnter={(event) => event.pointerType === "mouse" && setNear(link.href)}
                onFocus={() => setNear(link.href)}
                className={cn("block rounded-full px-3.5 py-2 text-sm", link.current && "font-semibold", ring)}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <a
        href={cartHref}
        aria-label={labels.cart(cartCount)}
        onClick={onCartClick}
        className={cn("relative grid size-10 shrink-0 place-items-center rounded-full hover:bg-foreground/10", ring)}
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 7h12l-.8 9.200a1 1 0 0 1-1 .8H5.800a1 1 0 0 1-1-.8zM7 7a3 3 0 0 1 6 0" />
        </svg>
        {cartCount > 0 ? (
          <span
            key={cartCount}
            aria-hidden="true"
            className="absolute end-0 top-0 grid h-[1.125rem] min-w-[1.125rem] place-items-center rounded-full bg-primary px-1 text-[0.6875rem] font-semibold leading-none tabular-nums text-primary-foreground transition duration-300 [transition-timing-function:cubic-bezier(0.3,1.7,0.5,1)] motion-reduce:transition-none motion-safe:starting:scale-50"
          >
            {cartCount > 99 ? "99+" : cartCount}
          </span>
        ) : null}
      </a>
    </header>
  );
}

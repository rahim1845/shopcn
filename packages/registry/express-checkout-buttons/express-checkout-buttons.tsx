"use client";

/**
 * express-checkout-buttons — accessible shell for wallet SDK buttons.
 * Contract in ./context.json. No fake wallet branding, ever.
 */

import type * as React from "react";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  group: "Express checkout",
  divider: "or",
};

export interface FallbackWallet {
  id: string;
  label: string;
  onClick?: () => void;
}

export interface ExpressCheckoutButtonsProps {
  /** The wallets' OWN SDK buttons (Apple Pay JS, Google Pay button, …). */
  wallets?: React.ReactNode[];
  /** Prototyping-only generic buttons; replace with real SDK buttons to ship. */
  fallbackWallets?: FallbackWallet[];
  /** Hide the trailing "or" divider (when nothing follows). */
  showDivider?: boolean;
  loading?: boolean;
  labels?: Partial<typeof DEFAULT_LABELS>;
  className?: string;
}

export function ExpressCheckoutButtons({
  wallets = [],
  fallbackWallets = [],
  showDivider = true,
  loading = false,
  labels: labelOverrides,
  className,
}: ExpressCheckoutButtonsProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };

  if (loading) {
    return (
      <div aria-busy="true" role="group" aria-label={labels.group} className={cn("space-y-3", className)}>
        <div aria-hidden="true" className="grid grid-cols-2 gap-2">
          <div className="h-10 animate-pulse rounded-md bg-muted" />
          <div className="h-10 animate-pulse rounded-md bg-muted" />
        </div>
      </div>
    );
  }

  const count = wallets.length + fallbackWallets.length;
  // No available wallets → nothing at all. An empty express row erodes trust.
  if (count === 0) return null;

  return (
    <div className={cn("space-y-3", className)}>
      <div
        role="group"
        aria-label={labels.group}
        className={cn("grid gap-2", count === 1 ? "grid-cols-1" : "grid-cols-2")}
      >
        {wallets.map((node, index) => (
          <div key={index} className="[&>*]:w-full">
            {node}
          </div>
        ))}
        {fallbackWallets.map((wallet) => (
          <button
            key={wallet.id}
            type="button"
            onClick={wallet.onClick}
            className="inline-flex min-h-10 items-center justify-center rounded-md bg-foreground px-4 py-2 text-center text-sm leading-snug font-medium text-background transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {wallet.label}
          </button>
        ))}
      </div>
      {showDivider ? (
        <p className="flex items-center gap-3 text-xs text-muted-foreground">
          <span aria-hidden="true" className="h-px flex-1 bg-border" />
          {labels.divider}
          <span aria-hidden="true" className="h-px flex-1 bg-border" />
        </p>
      ) : null}
    </div>
  );
}

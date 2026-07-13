/**
 * breadcrumbs — APG breadcrumb trail. Contract in ./context.json.
 * Static; server-component friendly.
 */

import type * as React from "react";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  nav: "Breadcrumb",
};

export interface Crumb {
  label: string;
  href?: string;
}

export interface BreadcrumbsProps extends React.ComponentPropsWithoutRef<"nav"> {
  items: Crumb[];
  loading?: boolean;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export function Breadcrumbs({
  items,
  loading = false,
  labels: labelOverrides,
  className,
  ...rest
}: BreadcrumbsProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };

  if (loading) {
    return (
      <nav aria-label={labels.nav} aria-busy="true" className={className} {...rest}>
        <div aria-hidden="true" className="h-4 w-48 animate-pulse rounded bg-muted" />
      </nav>
    );
  }

  // A one-crumb trail is noise.
  if (items.length < 2) return null;

  return (
    <nav aria-label={labels.nav} className={className} {...rest}>
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        {items.map((item, index) => {
          const isCurrent = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-1.5">
              {isCurrent ? (
                <span aria-current="page" className="font-medium text-foreground">
                  {item.label}
                </span>
              ) : (
                <a
                  href={item.href}
                  className="underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                >
                  {item.label}
                </a>
              )}
              {!isCurrent ? (
                <span aria-hidden="true" className="select-none">
                  /
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/**
 * category-card — navigational tile. Contract in ./context.json.
 * Static; server-component friendly.
 */

import type * as React from "react";
import type { Image } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  count: (n: number) => `${n} product${n === 1 ? "" : "s"}`,
};

export interface CategoryCardProps extends React.ComponentPropsWithoutRef<"article"> {
  label: string;
  href: string;
  image?: Image;
  productCount?: number;
  imageAspect?: string;
  loading?: boolean;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export function CategoryCard({
  label,
  href,
  image,
  productCount,
  imageAspect = "4 / 3",
  loading = false,
  labels: labelOverrides,
  className,
  ...rest
}: CategoryCardProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };

  if (loading) {
    return (
      <article aria-hidden="true" className={cn("flex flex-col gap-2", className)} {...rest}>
        <div className="w-full animate-pulse rounded-md bg-muted" style={{ aspectRatio: imageAspect }} />
        <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
      </article>
    );
  }

  return (
    <article className={cn("group relative flex flex-col gap-2", className)} {...rest}>
      <div
        className="w-full overflow-hidden rounded-md bg-muted"
        style={{ aspectRatio: imageAspect }}
      >
        {image ? (
          <img
            src={image.src}
            alt={image.alt}
            loading="lazy"
            className="size-full object-cover transition-transform group-hover:scale-[1.03]"
          />
        ) : null}
      </div>
      <div>
        <h3 className="text-sm font-medium">
          <a
            href={href}
            className="focus-visible:outline-none after:absolute after:inset-0 after:rounded-md focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-offset-2"
          >
            {label}
          </a>
        </h3>
        {productCount !== undefined ? (
          <p className="text-xs text-muted-foreground">{labels.count(productCount)}</p>
        ) : null}
      </div>
    </article>
  );
}

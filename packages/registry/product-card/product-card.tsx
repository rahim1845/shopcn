/**
 * product-card — listing-grid unit. Contract in ./context.json.
 * Server-component friendly: no state, no handlers.
 */

import type * as React from "react";
import type { Image, Product } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";
import { Price } from "@/registry/price/price";

const DEFAULT_LABELS = {
  outOfStock: "Out of stock",
  ratingText: (average: number, count: number) =>
    `Rated ${average} out of 5 from ${count} review${count === 1 ? "" : "s"}`,
};

export interface ProductCardProps extends React.ComponentPropsWithoutRef<"article"> {
  product: Product;
  /** Prefix for the default link target: `${hrefBase}/${product.handle}`. */
  hrefBase?: string;
  /** Explicit link target; wins over hrefBase. */
  href?: string;
  /** A second photo of the same product, shown on hover and focus. */
  hoverImage?: Image;
  /** Optional text chip overlaid on the image ("New", "-30%"). */
  badge?: string;
  /** Reserved image aspect ratio (CSS aspect-ratio value). */
  imageAspect?: string;
  /** Range presentation on listings. */
  rangeStyle?: "full" | "short";
  /** BCP-47 locale for price formatting. */
  locale?: string;
  /** Skeleton state. */
  loading?: boolean;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export function ProductCard({
  product,
  hrefBase = "/products",
  href,
  hoverImage,
  badge,
  imageAspect = "4 / 5",
  rangeStyle = "short",
  locale,
  loading = false,
  labels: labelOverrides,
  className,
  ...rest
}: ProductCardProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };

  if (loading) {
    return (
      <article
        aria-hidden="true"
        className={cn("relative flex flex-col gap-2", className)}
        {...rest}
      >
        <div className="w-full animate-pulse rounded-md bg-muted" style={{ aspectRatio: imageAspect }} />
        <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
        <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
      </article>
    );
  }

  const image = product.featuredImage ?? product.images[0];
  const outOfStock = product.variants.every((v) => !v.availableForSale);
  const rating = product.rating && product.rating.count > 0 ? product.rating : null;
  // Feeds sometimes score out of ten; the row only has five stars.
  const stars = Math.min(5, Math.max(0, rating?.average || 0));
  const target = href ?? `${hrefBase}/${product.handle}`;

  return (
    <article className={cn("group relative flex flex-col gap-2", className)} {...rest}>
      <div
        className="relative w-full overflow-hidden rounded-md bg-muted"
        style={{ aspectRatio: imageAspect }}
      >
        {image ? (
          // Plain <img>, not next/image: registry code must stay
          // framework-portable. Consumers on Next can swap it in.
          <img
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
            loading="lazy"
            className={cn(
              "size-full object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]",
              outOfStock && "opacity-50"
            )}
          />
        ) : null}
        {image && hoverImage && !outOfStock ? (
          // Decorative: the first photo already describes the product.
          <img
            src={hoverImage.src}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="absolute inset-0 size-full object-cover opacity-0 transition-[opacity,scale] duration-500 ease-out group-focus-within:opacity-100 group-hover:opacity-100 motion-safe:group-hover:scale-[1.03]"
          />
        ) : null}
        {badge ? (
          <span className="absolute start-3 top-3 rounded-md bg-background/90 px-2 py-0.5 text-xs font-medium">
            {badge}
          </span>
        ) : null}
        {outOfStock ? (
          <span className="absolute inset-x-0 bottom-0 bg-background/90 py-1.5 text-center text-xs font-medium text-muted-foreground">
            {labels.outOfStock}
          </span>
        ) : null}
      </div>

      <div className="flex flex-col gap-0.5">
        <h3 className="line-clamp-2 text-sm font-medium leading-snug">
          {/* Stretched link: the card's single interactive element. */}
          <a
            href={target}
            className="focus-visible:outline-none after:absolute after:inset-0 after:rounded-md focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-offset-2"
          >
            {product.title}
          </a>
        </h3>
        {product.vendor ? (
          <p className="text-xs text-muted-foreground">{product.vendor}</p>
        ) : null}
        <Price
          value={product.priceRange}
          rangeStyle={rangeStyle}
          locale={locale}
          className="text-sm"
        />
        {rating ? (
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <span aria-hidden="true">
              {"★".repeat(Math.round(stars))}
              {"☆".repeat(5 - Math.round(stars))}
            </span>
            <span aria-hidden="true">({rating.count})</span>
            <span className="sr-only">{labels.ratingText(stars, rating.count)}</span>
          </p>
        ) : null}
      </div>
    </article>
  );
}

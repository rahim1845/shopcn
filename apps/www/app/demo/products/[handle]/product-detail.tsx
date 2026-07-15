"use client";

/**
 * Product detail — the buy box. Wires variant-selector → price / stock /
 * quantity / add-to-cart / buy-now, plus gallery, description tabs, and
 * reviews. Selecting a variant drives the shown image, price, and availability.
 */

import * as React from "react";
import { useRouter } from "next/navigation";
import type { SelectedOption, Variant } from "@shopcn/types";
import { AddToCartButton } from "@/registry/add-to-cart-button/add-to-cart-button";
import { Breadcrumbs } from "@/registry/breadcrumbs/breadcrumbs";
import { BuyNowButton } from "@/registry/buy-now-button/buy-now-button";
import { Price } from "@/registry/price/price";
import { ProductBadge } from "@/registry/product-badge/product-badge";
import { ProductDescriptionTabs } from "@/registry/product-description-tabs/product-description-tabs";
import { ProductGallery } from "@/registry/product-gallery/product-gallery";
import { QuantityStepper } from "@/registry/quantity-stepper/quantity-stepper";
import { RatingStars } from "@/registry/rating-stars/rating-stars";
import { ReviewsSection } from "@/registry/reviews-section/reviews-section";
import { StockIndicator } from "@/registry/stock-indicator/stock-indicator";
import { VariantSelector } from "@/registry/variant-selector/variant-selector";
import { WishlistToggle } from "@/registry/wishlist-toggle/wishlist-toggle";
import { categoryById } from "../../lib/catalog";
import type { DemoProduct } from "../../lib/catalog";
import { useStore } from "../../lib/store";

export function ProductDetail({ product }: { product: DemoProduct }) {
  const router = useRouter();
  const { addVariant, savedIds, toggleSaved } = useStore();
  const noOptions = product.options.length === 0;

  const [selected, setSelected] = React.useState<Variant | null>(
    noOptions ? (product.variants[0] ?? null) : null
  );
  const [selectedOptions, setSelectedOptions] = React.useState<SelectedOption[]>([]);
  const [quantity, setQuantity] = React.useState(1);
  const saved = savedIds.includes(product.id);

  const category = categoryById(product.categoryId);
  const maxQty = selected?.availableForSale ? selected.quantityAvailable : undefined;

  // Explain the disabled add-to-cart while the selection is incomplete. The
  // variant-selector only emits a complete selection (its contract), so we
  // key off `selected` rather than trying to name a half-chosen axis — a
  // generic prompt that's always accurate. `selectedOptions` is retained for
  // future use (e.g. analytics) once partial emits are available.
  void selectedOptions;
  const selectionHint = !noOptions && !selected ? "Select options to add to cart" : null;

  const chooseVariant = (variant: Variant | null, options: SelectedOption[]) => {
    setSelected(variant);
    setSelectedOptions(options);
    // Clamp quantity to the newly selected variant's stock, if lower.
    const nextMax = variant?.availableForSale ? variant.quantityAvailable : undefined;
    if (nextMax !== undefined && quantity > nextMax) setQuantity(Math.max(1, nextMax));
  };

  const galleryImages = product.images.length > 0 ? product.images : [{ src: "/img/demo/tee.svg", alt: product.title }];

  const addToCart = async (variant: Variant) => {
    await new Promise((r) => setTimeout(r, 350));
    addVariant(product, variant, quantity);
  };

  const buyNow = async (variant: Variant) => {
    await new Promise((r) => setTimeout(r, 350));
    addVariant(product, variant, quantity);
    router.push("/demo/checkout");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs
        className="mb-6"
        items={[
          { label: "Home", href: "/demo" },
          { label: "Shop", href: "/demo/products" },
          ...(category ? [{ label: category.label, href: `/demo/products?category=${category.id}` }] : []),
          { label: product.title },
        ]}
      />

      <div className="grid gap-10 lg:grid-cols-2">
        <ProductGallery
          images={galleryImages}
          activeImageSrc={selected?.image?.src}
          className="lg:sticky lg:top-20 lg:h-fit"
        />

        <div className="flex flex-col gap-5">
          {product.badge ? (
            <ProductBadge intent={product.badge.intent} className="w-fit">
              {product.badge.text}
            </ProductBadge>
          ) : null}

          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">{product.vendor}</p>
            <h1 className="text-3xl font-semibold tracking-tight">{product.title}</h1>
            {product.rating && product.rating.count > 0 ? (
              <RatingStars rating={product.rating} href="#reviews" showAverage />
            ) : null}
          </div>

          <Price value={selected ? selected.price : product.priceRange} className="text-2xl" />

          <p className="text-sm text-muted-foreground">{product.description}</p>

          <StockIndicator variant={selected} />

          {!noOptions ? (
            <VariantSelector
              product={product}
              swatchColors={product.swatches}
              onVariantChange={chooseVariant}
            />
          ) : null}

          <div className="flex items-end gap-3">
            <QuantityStepper value={quantity} onChange={setQuantity} min={1} max={maxQty} />
            <WishlistToggle
              productTitle={product.title}
              saved={saved}
              onToggle={() => toggleSaved(product.id)}
              className="mb-0"
            />
          </div>

          <div className="flex flex-col gap-2">
            {selectionHint ? (
              <p role="status" className="text-sm text-muted-foreground">
                {selectionHint}
              </p>
            ) : null}
            <AddToCartButton variant={selected} onAdd={addToCart} />
            <BuyNowButton variant={selected} onBuyNow={buyNow} />
          </div>
        </div>
      </div>

      <div className="mt-14 max-w-3xl">
        <ProductDescriptionTabs
          sections={product.details.map((d) => ({
            id: d.id,
            label: d.label,
            content: <p className="leading-relaxed">{d.body}</p>,
          }))}
        />
      </div>

      <div id="reviews" className="mt-14 max-w-3xl scroll-mt-20">
        <ReviewsSection
          rating={product.rating ?? null}
          reviews={product.reviews}
          distribution={product.distribution}
          hasMore={false}
          writeReviewSlot={
            <button className="rounded-md border border-input px-3 py-1.5 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              Write a review
            </button>
          }
        />
      </div>
    </div>
  );
}

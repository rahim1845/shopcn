"use client";

/**
 * Product detail — the buy box. Wires variant-selector → price / stock /
 * quantity / add-to-cart / buy-now, plus gallery, description tabs, and
 * reviews. Selecting a variant drives the shown image, price, and availability.
 */

import * as React from "react";
import { useRouter } from "next/navigation";
import type { Variant } from "@shopcn/types";
import { BundleBuilder } from "@/registry/bundle-builder/bundle-builder";
import { AddToCartButton } from "@/registry/add-to-cart-button/add-to-cart-button";
import { Breadcrumbs } from "@/registry/breadcrumbs/breadcrumbs";
import { BuyNowButton } from "@/registry/buy-now-button/buy-now-button";
import { Price } from "@/registry/price/price";
import { DeliveryEstimate } from "@/registry/delivery-estimate/delivery-estimate";
import { ProductBadge } from "@/registry/product-badge/product-badge";
import { ProductCarousel } from "@/registry/product-carousel/product-carousel";
import { ProductDescriptionTabs } from "@/registry/product-description-tabs/product-description-tabs";
import { ProductGallery } from "@/registry/product-gallery/product-gallery";
import { QuantityStepper } from "@/registry/quantity-stepper/quantity-stepper";
import { RatingStars } from "@/registry/rating-stars/rating-stars";
import { ReviewForm } from "@/registry/review-form/review-form";
import { ReviewsSection } from "@/registry/reviews-section/reviews-section";
import { SizeGuide } from "@/registry/size-guide/size-guide";
import { StickyBuyBar } from "@/registry/sticky-buy-bar/sticky-buy-bar";
import { StockIndicator } from "@/registry/stock-indicator/stock-indicator";
import { VariantSelector } from "@/registry/variant-selector/variant-selector";
import { WishlistToggle } from "@/registry/wishlist-toggle/wishlist-toggle";
import { boughtTogether, categoryById, relatedProducts } from "../../lib/catalog";
import type { DemoProduct } from "../../lib/catalog";
import { quoteDelivery } from "../../lib/delivery";
import type { DeliveryQuote } from "../../lib/delivery";
import { useStore } from "../../lib/store";

const SIZE_ROWS = [
  { size: "S", values: [[88, 94], 69, 20] },
  { size: "M", values: [[95, 101], 72, 21] },
  { size: "L", values: [[102, 109], 75, 22] },
  { size: "XL", values: [[110, 117], 78, 23] },
] satisfies { size: string; values: (number | [number, number])[] }[];

export function ProductDetail({ product }: { product: DemoProduct }) {
  const router = useRouter();
  const { addVariant, savedIds, toggleSaved, setCartOpen } = useStore();
  const noOptions = product.options.length === 0;

  const [selected, setSelected] = React.useState<Variant | null>(
    noOptions ? (product.variants[0] ?? null) : null
  );
  const [quantity, setQuantity] = React.useState(1);
  const saved = savedIds.includes(product.id);

  const category = categoryById(product.categoryId);
  const maxQty = selected?.availableForSale ? selected.quantityAvailable : undefined;

  // Explain the disabled add-to-cart while the selection is incomplete. The
  // variant-selector only emits a complete selection (its contract), so this
  // can't name the missing option, only say that one is missing.
  const selectionHint = !noOptions && !selected ? "Select options to add to cart" : null;

  const chooseVariant = (variant: Variant | null) => {
    setSelected(variant);
    // Clamp quantity to the newly selected variant's stock, if lower.
    const nextMax = variant?.availableForSale ? variant.quantityAvailable : undefined;
    if (nextMax !== undefined && quantity > nextMax) setQuantity(Math.max(1, nextMax));
  };

  // Every size costs the same: show that price, sale and all, from the start.
  const first = product.variants[0];
  const sharedPrice =
    first && product.variants.every((v) => v.price.current.amount === first.price.current.amount) ? first.price : null;

  const addToCart = async (variant: Variant) => {
    await new Promise((r) => setTimeout(r, 350));
    addVariant(product, variant, quantity);
  };

  const buyNow = async (variant: Variant) => {
    await new Promise((r) => setTimeout(r, 350));
    addVariant(product, variant, quantity, "none");
    router.push("/demo/checkout");
  };

  const buyArea = React.useRef<HTMLDivElement>(null);
  const [writing, setWriting] = React.useState(false);

  // Dates depend on the shopper's clock, so they are worked out after the
  // server's HTML is in place.
  const [quote, setQuote] = React.useState<DeliveryQuote | null>(null);
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQuote(quoteDelivery());
  }, []);

  const sizes = product.options.find((o) => o.name === "Size")?.values ?? [];
  const sizeRows = product.categoryId === "apparel" ? SIZE_ROWS.filter((row) => sizes.includes(row.size)) : [];

  const bundle = [product, ...boughtTogether(product)].flatMap((p, index) => {
    const variant = (index === 0 ? selected : null) ?? p.variants.find((v) => v.availableForSale);
    return variant ? [{ product: p, variant, required: index === 0 }] : [];
  });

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

      <div className="grid gap-6 md:grid-cols-2 md:gap-10">
        <ProductGallery
          images={product.images}
          activeImageSrc={selected?.image?.src}
          // Cropped on phones so price and options start on the first screen.
          className="md:sticky md:top-20 md:h-fit max-md:[&>[role=tabpanel]]:max-h-[42svh]"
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

          <Price value={selected?.price ?? sharedPrice ?? product.priceRange} className="text-2xl" />

          <p className="text-sm text-muted-foreground">{product.description}</p>

          <StockIndicator variant={selected} />

          {!noOptions ? (
            <VariantSelector
              product={product}
              swatchColors={product.swatches}
              onVariantChange={chooseVariant}
            />
          ) : null}
          {sizeRows.length > 0 ? (
            <SizeGuide
              measurements={["Chest", "Length", "Sleeve"]}
              rows={sizeRows}
              selectedSize={selected?.selectedOptions.find((o) => o.name === "Size")?.value}
              howToMeasure={[
                "Chest: around the fullest part, tape level under your arms.",
                "Length: from the top of the shoulder to the hem.",
              ]}
              className="-mt-2 self-start"
              contentClassName="demo-theme"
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

          <div ref={buyArea} tabIndex={-1} className="flex flex-col gap-2 outline-none">
            {selectionHint ? (
              <p role="status" className="text-sm text-muted-foreground">
                {selectionHint}
              </p>
            ) : null}
            <AddToCartButton variant={selected} onAdd={addToCart} />
            <BuyNowButton variant={selected} onBuyNow={buyNow} />
          </div>

          <DeliveryEstimate
            {...quote}
            loading={quote === null}
            onCutoffPassed={() => setQuote((old) => quoteDelivery(old?.destination))}
            onDestinationChange={async (code) => {
              await new Promise((r) => setTimeout(r, 400));
              if (!/^\d{5}$/.test(code)) throw new Error("Unknown ZIP code");
              setQuote(quoteDelivery(code));
            }}
            className="rounded-lg border border-border p-4"
          />
        </div>
      </div>

      {bundle.length > 1 ? (
        <BundleBuilder
          items={bundle}
          onAdd={async (variants) => {
            await new Promise((r) => setTimeout(r, 350));
            for (const variant of variants) {
              const item = bundle.find((b) => b.variant.id === variant.id);
              if (item) addVariant(item.product, variant, 1, "none");
            }
            setCartOpen(true);
          }}
          className="mt-14 max-w-3xl"
        />
      ) : null}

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
          locale="en-US"
          rating={product.rating ?? null}
          reviews={product.reviews}
          distribution={product.distribution}
          hasMore={false}
          writeReviewSlot={
            <button
              type="button"
              aria-expanded={writing}
              onClick={() => setWriting((open) => !open)}
              className="rounded-md border border-input px-3 py-1.5 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {writing ? "Close form" : "Write a review"}
            </button>
          }
        />
        {writing ? (
          <ReviewForm
            productTitle={product.title}
            onSubmit={() => new Promise((r) => setTimeout(r, 500))}
            className="mt-8 rounded-lg border border-border p-5"
          />
        ) : null}
      </div>

      <ProductCarousel
        title="You may also like"
        products={relatedProducts(product)}
        hrefBase="/demo/products"
        className="mt-14"
      />

      <StickyBuyBar
        product={product}
        variant={selected}
        watch={buyArea}
        onAdd={async (variant) => {
          await new Promise((r) => setTimeout(r, 350));
          addVariant(product, variant, quantity, "toast");
        }}
        locale="en-US"
      />
    </div>
  );
}

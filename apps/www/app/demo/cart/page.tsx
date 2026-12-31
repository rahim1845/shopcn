"use client";

import { CartPage } from "@/registry/cart-page/cart-page";
import { PromoCodeInput } from "@/registry/promo-code-input/promo-code-input";
import { ShippingProgressBar } from "@/registry/shipping-progress-bar/shipping-progress-bar";
import { useStore } from "../lib/store";

export default function CartRoute() {
  const { ready, cart, freeShippingThreshold, setQuantity, removeLine, applyPromo, removePromo, updatingLineIds } = useStore();
  const appliedDiscount = cart.cost.discounts?.[0] ?? null;

  if (!ready) return <div aria-busy="true" className="min-h-[70vh]" />;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      {cart.lines.length > 0 ? (
        <div className="mb-8">
          <ShippingProgressBar subtotal={cart.cost.subtotal} threshold={freeShippingThreshold} />
        </div>
      ) : null}

      <CartPage
        cart={cart}
        checkoutHref="/demo/checkout"
        continueHref="/demo/products"
        updatingLineIds={updatingLineIds}
        onQuantityChange={setQuantity}
        onRemove={removeLine}
        promoSlot={
          <PromoCodeInput
            applied={appliedDiscount}
            onApply={applyPromo}
            onRemove={removePromo}
          />
        }
      />
    </div>
  );
}

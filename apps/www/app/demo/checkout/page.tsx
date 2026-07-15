"use client";

/**
 * Full checkout flow assembled from registry components: checkout-steps,
 * express-checkout-buttons, address-form, shipping-method-selector,
 * payment-method-selector, order-review-block, and a live order-summary.
 */

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Address, Order } from "@shopcn/types";
import { AddressForm } from "@/registry/address-form/address-form";
import { CheckoutSteps } from "@/registry/checkout-steps/checkout-steps";
import { ExpressCheckoutButtons } from "@/registry/express-checkout-buttons/express-checkout-buttons";
import { OrderReviewBlock, formatAddress } from "@/registry/order-review-block/order-review-block";
import { OrderSummary } from "@/registry/order-summary/order-summary";
import { PaymentMethodSelector } from "@/registry/payment-method-selector/payment-method-selector";
import { ShippingMethodSelector } from "@/registry/shipping-method-selector/shipping-method-selector";
import { buildCost, shippingMethodById, shippingMethods } from "../lib/checkout";
import { useStore } from "../lib/store";

const STEPS = [
  { id: "information", label: "Information" },
  { id: "shipping", label: "Shipping" },
  { id: "payment", label: "Payment" },
  { id: "review", label: "Review" },
];

const COUNTRIES = [
  { code: "AE", name: "United Arab Emirates" },
  { code: "AU", name: "Australia" },
  { code: "CA", name: "Canada" },
  { code: "DE", name: "Germany" },
  { code: "GB", name: "United Kingdom" },
  { code: "IN", name: "India" },
  { code: "US", name: "United States" },
];

const PAYMENT_METHODS = [
  {
    id: "card",
    label: "Card",
    description: "Visa, Mastercard, Amex",
    detail: (
      <p className="text-xs text-muted-foreground">
        Your payment provider&apos;s card fields (Stripe Elements, etc.) mount here.
        shopcn never renders payment inputs itself — this is a UI-only selector.
      </p>
    ),
  },
  { id: "paypal", label: "PayPal", description: "Redirects to PayPal to finish" },
  { id: "cod", label: "Cash on delivery", description: "Pay when it arrives" },
];

export default function CheckoutRoute() {
  const router = useRouter();
  const { cart, checkout, setCheckout, completeOrder } = useStore();
  const [step, setStep] = React.useState("information");
  const [emailError, setEmailError] = React.useState<string | undefined>();

  const cost = buildCost(cart.cost.subtotal, cart.cost.discounts, checkout.shippingMethodId);

  if (cart.lines.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Your cart is empty</h1>
        <p className="mt-2 text-sm text-muted-foreground">Add something before checking out.</p>
        <Link
          href="/demo/products"
          className="mt-6 inline-flex rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Shop all
        </Link>
      </div>
    );
  }

  const currentIndex = STEPS.findIndex((s) => s.id === step);
  const goTo = (id: string) => {
    const target = STEPS.findIndex((s) => s.id === id);
    if (target <= currentIndex) setStep(id); // only navigate back to completed steps
  };

  const submitInformation = (address: Address) => {
    const emailField = document.getElementById("checkout-email") as HTMLInputElement | null;
    const email = emailField?.value.trim() ?? "";
    if (!email || !email.includes("@")) {
      setEmailError("Enter a valid email address");
      return;
    }
    setEmailError(undefined);
    setCheckout({ email, address });
    setStep("shipping");
  };

  const placeOrder = () => {
    const method = shippingMethodById(checkout.shippingMethodId);
    const now = new Date().toISOString();
    const order: Order = {
      id: `order_${Date.now()}`,
      orderNumber: `#FS${1000 + cart.totalQuantity * 7 + cart.lines.length * 13}`,
      createdAt: now,
      status: "processing",
      lines: cart.lines,
      cost,
      shippingAddress: checkout.address ?? undefined,
      shippingMethod: method,
      trackingNumber: "FS-7731-0042",
      events: [
        { status: "processing", label: "Order confirmed", timestamp: now },
      ],
    };
    completeOrder(order, checkout.email);
    router.push("/demo/order");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <CheckoutSteps steps={STEPS} currentStepId={step} onNavigate={goTo} className="mb-10" />

      <div className="grid gap-10 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0">
          {step === "information" ? (
            <div className="space-y-6">
              <ExpressCheckoutButtons
                fallbackWallets={[
                  { id: "apple", label: "Apple Pay (demo)", onClick: placeOrder },
                  { id: "gpay", label: "Google Pay (demo)", onClick: placeOrder },
                ]}
              />
              <div className="space-y-2">
                <label htmlFor="checkout-email" className="text-sm font-medium">
                  Email
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  autoComplete="email"
                  defaultValue={checkout.email}
                  aria-invalid={emailError ? true : undefined}
                  aria-describedby={emailError ? "checkout-email-error" : undefined}
                  placeholder="you@example.com"
                  className="h-9 w-full max-w-md rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                {emailError ? (
                  <p id="checkout-email-error" className="text-sm text-destructive">
                    {emailError}
                  </p>
                ) : null}
              </div>
              <div>
                <h2 className="mb-3 text-sm font-semibold">Shipping address</h2>
                <AddressForm
                  countries={COUNTRIES}
                  autocompleteSection="shipping"
                  defaultValue={checkout.address ?? undefined}
                  onSubmit={submitInformation}
                  labels={{ submit: "Continue to shipping" }}
                />
              </div>
            </div>
          ) : null}

          {step === "shipping" ? (
            <div className="space-y-6">
              <ShippingMethodSelector
                methods={shippingMethods}
                selectedId={checkout.shippingMethodId}
                onSelect={(id) => setCheckout({ shippingMethodId: id })}
              />
              <div className="flex gap-3">
                <button
                  onClick={() => setStep("information")}
                  className="rounded-md border border-input px-4 py-2 text-sm font-medium hover:bg-muted"
                >
                  Back
                </button>
                <button
                  onClick={() => setStep("payment")}
                  disabled={!checkout.shippingMethodId}
                  className="rounded-md bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                >
                  Continue to payment
                </button>
              </div>
            </div>
          ) : null}

          {step === "payment" ? (
            <div className="space-y-6">
              <PaymentMethodSelector
                methods={PAYMENT_METHODS}
                selectedId={checkout.paymentMethodId}
                onSelect={(id) => setCheckout({ paymentMethodId: id })}
              />
              <div className="flex gap-3">
                <button
                  onClick={() => setStep("shipping")}
                  className="rounded-md border border-input px-4 py-2 text-sm font-medium hover:bg-muted"
                >
                  Back
                </button>
                <button
                  onClick={() => setStep("review")}
                  disabled={!checkout.paymentMethodId}
                  className="rounded-md bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                >
                  Review order
                </button>
              </div>
            </div>
          ) : null}

          {step === "review" ? (
            <div className="space-y-6">
              <OrderReviewBlock
                rows={[
                  { id: "contact", label: "Contact", value: checkout.email, onEdit: () => setStep("information") },
                  {
                    id: "address",
                    label: "Ship to",
                    value: checkout.address ? formatAddress(checkout.address) : "—",
                    onEdit: () => setStep("information"),
                  },
                  {
                    id: "shipping",
                    label: "Shipping",
                    value: shippingMethodById(checkout.shippingMethodId)?.label ?? "—",
                    onEdit: () => setStep("shipping"),
                  },
                  {
                    id: "payment",
                    label: "Payment",
                    value: PAYMENT_METHODS.find((m) => m.id === checkout.paymentMethodId)?.label ?? "—",
                    onEdit: () => setStep("payment"),
                  },
                ]}
              />
              <button
                onClick={placeOrder}
                className="inline-flex h-11 w-full items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-auto sm:px-8"
              >
                Place order
              </button>
            </div>
          ) : null}
        </div>

        {/* Order summary sidebar */}
        <aside className="lg:sticky lg:top-20 lg:h-fit">
          <div className="space-y-4 rounded-lg border border-border p-5">
            <ul className="space-y-3 border-b border-border pb-4">
              {cart.lines.map((line) => (
                <li key={line.id} className="flex items-center gap-3">
                  {line.image ? (
                    <img src={line.image.src} alt={line.image.alt} className="size-12 shrink-0 rounded-md border border-border object-cover" />
                  ) : null}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{line.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {line.variantTitle ? `${line.variantTitle} · ` : ""}Qty {line.quantity}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <OrderSummary cost={cost} locale="en-US" />
          </div>
        </aside>
      </div>
    </div>
  );
}

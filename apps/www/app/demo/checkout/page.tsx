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
import { buildCost, shippingMethodFor, shippingMethodsFor } from "../lib/checkout";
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

type AddressErrors = NonNullable<React.ComponentProps<typeof AddressForm>["errors"]>;

/** Countries on our list where addresses have no postal code. */
const NO_POSTAL_CODE = new Set(["AE"]);

function checkAddress(address: Address): AddressErrors {
  const errors: AddressErrors = {};
  if (!address.name) errors.name = "Enter your full name";
  if (!address.line1) errors.line1 = "Enter the street address";
  if (!address.city) errors.city = "Enter the town or city";
  if (!address.countryCode) errors.countryCode = "Choose a country";
  if (!address.postalCode && !NO_POSTAL_CODE.has(address.countryCode)) {
    errors.postalCode = "Enter the postal or ZIP code";
  }
  return errors;
}

export default function CheckoutRoute() {
  const router = useRouter();
  const { ready, cart, checkout, setCheckout, completeOrder } = useStore();
  const [step, setStep] = React.useState("information");
  const [emailError, setEmailError] = React.useState<string | undefined>();
  const [addressErrors, setAddressErrors] = React.useState<AddressErrors>({});

  // Each step replaces the last one, so take focus to the new step. Otherwise
  // it falls back to <body> and keyboard shoppers start again from the top.
  const stepRef = React.useRef<HTMLDivElement>(null);
  const shownStep = React.useRef(step);
  React.useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    stepRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [step]);

  const cost = buildCost(cart.cost.subtotal, cart.cost.discounts, checkout.shippingMethodId);

  // Placing an order empties the cart a moment before the next page opens.
  // Without this the shopper sees "Your cart is empty" in between.
  const [placed, setPlaced] = React.useState(false);

  if (!ready || placed) return <div aria-busy="true" className="min-h-[70vh]" />;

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
    const badEmail = !/^\S+@\S+\.\S+$/.test(email);
    const problems = checkAddress(address);
    setEmailError(badEmail ? "Enter an email address, like name@example.com" : undefined);
    setAddressErrors(problems);
    if (badEmail) emailField?.focus();
    if (badEmail || Object.keys(problems).length > 0) return;
    setCheckout({ email, address });
    setStep("shipping");
  };

  const placeOrder = (shippingId: string | null) => {
    const now = new Date().toISOString();
    const order: Order = {
      id: `order_${Date.now()}`,
      orderNumber: `#FS${1000 + cart.totalQuantity * 7 + cart.lines.length * 13}`,
      createdAt: now,
      status: "processing",
      lines: cart.lines,
      cost: buildCost(cart.cost.subtotal, cart.cost.discounts, shippingId),
      shippingAddress: checkout.address ?? undefined,
      shippingMethod: shippingMethodFor(cart.cost.total, shippingId),
      trackingNumber: "FS-7731-0042",
      events: [
        { status: "processing", label: "Order confirmed", timestamp: now },
      ],
    };
    setPlaced(true);
    completeOrder(order, checkout.email);
    router.push("/demo/order");
  };

  // A wallet skips the shipping step, so it goes out the standard way.
  const payExpress = () => placeOrder("standard");

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">Checkout</h1>
      <CheckoutSteps steps={STEPS} currentStepId={step} onNavigate={goTo} className="mb-10" />

      <div className="grid gap-10 lg:grid-cols-[1fr_22rem]">
        <div
          ref={stepRef}
          tabIndex={-1}
          role="group"
          aria-label={`Step ${currentIndex + 1} of ${STEPS.length}: ${STEPS[currentIndex]!.label}`}
          className="min-w-0 outline-none"
        >
          {step === "information" ? (
            <div className="space-y-6">
              <ExpressCheckoutButtons
                fallbackWallets={[
                  { id: "apple", label: "Apple Pay (demo)", onClick: payExpress },
                  { id: "gpay", label: "Google Pay (demo)", onClick: payExpress },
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
                  <p id="checkout-email-error" role="alert" className="text-sm text-destructive">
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
                  errors={addressErrors}
                  onSubmit={submitInformation}
                  labels={{ submit: "Continue to shipping" }}
                />
              </div>
            </div>
          ) : null}

          {step === "shipping" ? (
            <div className="space-y-6">
              <ShippingMethodSelector
                methods={shippingMethodsFor(cart.cost.total)}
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
                    value: shippingMethodFor(cart.cost.total, checkout.shippingMethodId)?.label ?? "—",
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
                onClick={() => placeOrder(checkout.shippingMethodId)}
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

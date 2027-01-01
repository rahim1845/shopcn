"use client";

import Link from "next/link";
import { OrderConfirmation } from "@/registry/order-confirmation/order-confirmation";
import { OrderTrackingTimeline } from "@/registry/order-tracking-timeline/order-tracking-timeline";
import { useStore } from "../lib/store";

const EXPECTED_STEPS = ["Order confirmed", "Packed", "Shipped", "Out for delivery", "Delivered"];

export default function OrderRoute() {
  const { ready, lastOrder, lastOrderEmail } = useStore();

  if (!ready) return <div aria-busy="true" className="min-h-[70vh]" />;

  if (!lastOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Track your order</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Order tracking appears here once you&rsquo;ve placed an order — we&rsquo;ll also email you a
          tracking number the moment it ships.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/demo/products"
            className="inline-flex rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Shop all
          </Link>
          <Link
            href="/demo/help/contact"
            className="inline-flex rounded-md border border-input px-5 py-2.5 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Contact us
          </Link>
        </div>
      </div>
    );
  }

  const events = lastOrder.events ?? [];
  const reached = new Set(events.map((event) => event.label));

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <OrderConfirmation
        order={lastOrder}
        confirmationEmail={lastOrderEmail ?? undefined}
        continueHref="/demo/products"
        locale="en-US"
      />
      <div className="mt-10 border-t border-border pt-8">
        <h2 className="mb-4 text-lg font-semibold tracking-tight">Track your order</h2>
        <OrderTrackingTimeline
          events={events}
          expectedSteps={EXPECTED_STEPS.filter((step) => !reached.has(step))}
          trackingNumber={lastOrder.trackingNumber}
          locale="en-US"
        />
      </div>
    </div>
  );
}

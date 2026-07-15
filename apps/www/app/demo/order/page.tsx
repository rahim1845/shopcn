"use client";

import Link from "next/link";
import { OrderConfirmation } from "@/registry/order-confirmation/order-confirmation";
import { OrderTrackingTimeline } from "@/registry/order-tracking-timeline/order-tracking-timeline";
import { useStore } from "../lib/store";

const EXPECTED_STEPS = ["Order confirmed", "Packed", "Shipped", "Out for delivery", "Delivered"];

export default function OrderRoute() {
  const { lastOrder, lastOrderEmail } = useStore();

  if (!lastOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">No recent order</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Place an order to see the confirmation here.
        </p>
        <Link
          href="/demo/products"
          className="mt-6 inline-flex rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Shop all
        </Link>
      </div>
    );
  }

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
          events={lastOrder.events ?? []}
          expectedSteps={EXPECTED_STEPS}
          trackingNumber={lastOrder.trackingNumber}
          locale="en-US"
        />
      </div>
    </div>
  );
}

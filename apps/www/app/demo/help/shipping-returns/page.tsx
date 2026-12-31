import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/registry/breadcrumbs/breadcrumbs";

export const metadata: Metadata = {
  title: "Shipping & returns",
  description: "Free carbon-neutral shipping over $75, 30-day returns, and at-cost repairs for life.",
};

const SECTIONS = [
  {
    id: "shipping",
    heading: "Shipping",
    body: "Free carbon-neutral shipping on every order over $75; a flat $6 under that. Orders ship within 1–2 business days and arrive in 3–5 business days. You'll get a tracking number by email the moment your order ships.",
  },
  {
    id: "returns",
    heading: "Returns",
    body: "You have 30 days from delivery to return anything, no questions asked. Items should be unworn and in original condition. Start a return by contacting us and we'll email a prepaid label — refunds land within 5 business days of us receiving the item.",
  },
  {
    id: "repairs",
    heading: "Repairs, not replacements",
    body: "The most sustainable product is the one you keep. Send any Field Supply piece back for at-cost repair for the life of the product — we'll re-wax canvas, re-stitch seams, and replace hardware rather than see it landfilled.",
  },
];

export default function ShippingReturnsRoute() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Breadcrumbs
        className="mb-4"
        items={[
          { label: "Home", href: "/demo" },
          { label: "Help", href: "/demo/help" },
          { label: "Shipping & returns" },
        ]}
      />
      <h1 className="text-2xl font-semibold tracking-tight">Shipping &amp; returns</h1>

      <div className="mt-8 flex flex-col gap-8">
        {SECTIONS.map((s) => (
          <section key={s.id} aria-labelledby={s.id}>
            <h2 id={s.id} className="text-lg font-semibold tracking-tight">
              {s.heading}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
          </section>
        ))}
      </div>

      <div className="mt-10 rounded-lg border border-border bg-muted/30 p-5 text-sm text-muted-foreground">
        Need to start a return or ask about a repair?{" "}
        <Link href="/demo/help/contact" className="font-medium text-foreground underline underline-offset-4">
          Contact us
        </Link>
        .
      </div>
    </div>
  );
}

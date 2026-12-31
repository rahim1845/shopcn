import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/registry/breadcrumbs/breadcrumbs";

export const metadata: Metadata = {
  title: "Help center",
  description: "Track an order, read the shipping & returns policy, or get in touch.",
};

const TOPICS = [
  {
    href: "/demo/order",
    title: "Track your order",
    body: "See where your delivery is, from confirmed to delivered.",
  },
  {
    href: "/demo/help/shipping-returns",
    title: "Shipping & returns",
    body: "Delivery times, the 30-day returns window, and at-cost repairs.",
  },
  {
    href: "/demo/help/contact",
    title: "Contact us",
    body: "Reach a person about an order, a product, or a repair.",
  },
];

export default function HelpRoute() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Breadcrumbs
        className="mb-4"
        items={[{ label: "Home", href: "/demo" }, { label: "Help" }]}
      />
      <h1 className="text-2xl font-semibold tracking-tight">Help center</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Everything for after you&rsquo;ve added to cart — and before.
      </p>

      <ul className="mt-8 grid list-none gap-4 p-0 sm:grid-cols-3">
        {TOPICS.map((t) => (
          <li key={t.href}>
            <Link
              href={t.href}
              className="flex h-full flex-col rounded-lg border border-border p-5 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="text-sm font-semibold text-foreground">{t.title}</span>
              <span className="mt-1 text-sm text-muted-foreground">{t.body}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

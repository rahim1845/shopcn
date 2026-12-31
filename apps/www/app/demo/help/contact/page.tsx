import type { Metadata } from "next";
import { Breadcrumbs } from "@/registry/breadcrumbs/breadcrumbs";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Reach Field Supply about an order, a product question, or a repair.",
};

const CHANNELS = [
  {
    heading: "Email",
    value: "help@fieldsupply.example",
    href: "mailto:help@fieldsupply.example",
    note: "We reply within one business day.",
  },
  {
    heading: "Order questions",
    value: "Have your order number ready",
    href: "/demo/order",
    note: "Track an existing order first — it may answer your question.",
  },
];

export default function ContactRoute() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Breadcrumbs
        className="mb-4"
        items={[
          { label: "Home", href: "/demo" },
          { label: "Help", href: "/demo/help" },
          { label: "Contact" },
        ]}
      />
      <h1 className="text-2xl font-semibold tracking-tight">Contact us</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        A real person reads every message — about an order, a product, or a repair.
      </p>

      <ul className="mt-8 flex list-none flex-col gap-4 p-0">
        {CHANNELS.map((c) => (
          <li key={c.heading} className="rounded-lg border border-border p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-foreground">{c.heading}</h2>
            <a
              href={c.href}
              className="mt-1 block text-base font-medium text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
            >
              {c.value}
            </a>
            <p className="mt-1 text-sm text-muted-foreground">{c.note}</p>
          </li>
        ))}
      </ul>

      <p className="mt-8 text-xs text-muted-foreground">
        Field Supply is a fictional store demonstrating shopcn; the address above isn&rsquo;t monitored.
      </p>
    </div>
  );
}

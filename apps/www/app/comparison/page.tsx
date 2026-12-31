"use client";

/**
 * Kill-criterion-2 comparison (brief §8): two agent-authored builds of the
 * SAME product section from the SAME data — one written with only general
 * shadcn knowledge, one written following the shopcn context.json layer.
 * Both artifacts are mounted verbatim. Judge for yourself; the observed
 * differences table below is filled from live inspection of both builds.
 */

import * as React from "react";
import PlainShadcnProductSection from "./plain-shadcn";
import WithContextProductSection from "./with-context";
import { comparisonProduct } from "./fixture";

function Panel({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const [log, setLog] = React.useState("—");
  const onAdd = async (variantId: string) => {
    await new Promise((r) => setTimeout(r, 400));
    setLog(`onAdd("${variantId}") resolved`);
  };
  return (
    <section className="flex min-w-0 flex-col gap-3">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </div>
      {/* The two builds are shown as written, and each has its own <h1>. Tell
          assistive tech where they really sit in this page. */}
      <div
        ref={(el) => el?.querySelectorAll("h1").forEach((h) => h.setAttribute("aria-level", "3"))}
        className="flex-1 rounded-[1.75rem] bg-card p-6 ring-1 ring-foreground/10"
      >
        {React.Children.map(children, (child) =>
          React.isValidElement(child)
            ? React.cloneElement(child as React.ReactElement<{ onAdd?: typeof onAdd }>, { onAdd })
            : child
        )}
      </div>
      <p className="font-mono text-xs text-muted-foreground">last event → {log}</p>
    </section>
  );
}

export default function ComparisonPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-14 px-4 pb-6 pt-10 sm:px-6 md:pt-16">
      <header className="max-w-3xl space-y-3">
        <h1 className="text-balance text-4xl font-semibold tracking-[-0.035em] md:text-5xl">
          Same task, with and without shopcn
        </h1>
        <p className="text-muted-foreground">
          Two isolated coding agents received the identical brief: build a
          product section (image, title, price, Color/Size selection,
          add-to-cart) for the product below — which has a sale variant, one
          out-of-stock combination, and one fully out-of-stock color. The only
          difference: agent B was given the shopcn context.json files for
          variant-selector, price, and add-to-cart-button. Neither artifact
          has been edited.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-2">
        <Panel title="A — plain shadcn knowledge" subtitle="No context layer; the agent's own best judgment.">
          <PlainShadcnProductSection product={comparisonProduct} onAdd={async () => {}} />
        </Panel>
        <Panel title="B — with shopcn context.json" subtitle="Same brief plus the three context files as the spec.">
          <WithContextProductSection product={comparisonProduct} onAdd={async () => {}} />
        </Panel>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold tracking-tight">
          Observed differences (probed live in the browser, 2026-07-13)
        </h2>
        <div
          role="region"
          aria-label="Observed differences"
          tabIndex={0}
          className="overflow-x-auto rounded-[1.75rem] bg-[var(--tile)] px-6 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-border text-start">
                <th scope="col" className="py-3 pe-4 text-start font-medium">Documented failure point</th>
                <th scope="col" className="py-3 pe-4 text-start font-medium">A — plain shadcn</th>
                <th scope="col" className="py-3 text-start font-medium">B — with context</th>
              </tr>
            </thead>
            <tbody className="text-muted-foreground">
              <tr className="border-b border-border align-top last:border-0">
                <th scope="row" className="py-3 pe-4 text-start font-medium text-foreground">Fully out-of-stock color (Clay)</th>
                <td className="py-3 pe-4">Plain clickable button — no disabled state, no reason given</td>
                <td className="py-3">aria-disabled + focusable + &quot;Out of stock&quot; via aria-describedby</td>
              </tr>
              <tr className="border-b border-border align-top last:border-0">
                <th scope="row" className="py-3 pe-4 text-start font-medium text-foreground">Out-of-stock combination (Sand + L)</th>
                <td className="py-3 pe-4">Lets you select the impossible state, warns afterwards</td>
                <td className="py-3">Pre-disabled with reason; selection can never land on it</td>
              </tr>
              <tr className="border-b border-border align-top last:border-0">
                <th scope="row" className="py-3 pe-4 text-start font-medium text-foreground">Sale price semantics (Moss / M)</th>
                <td className="py-3 pe-4">line-through CSS only — screen readers hear two bare numbers</td>
                <td className="py-3">Real &lt;s&gt; element (announced), per the price contract</td>
              </tr>
              <tr className="border-b border-border align-top last:border-0">
                <th scope="row" className="py-3 pe-4 text-start font-medium text-foreground">Add-to-cart while request is in flight</th>
                <td className="py-3 pe-4">Natively disabled — screen-reader focus dumped to body</td>
                <td className="py-3">aria-disabled + click guard — focus and announcement preserved</td>
              </tr>
              <tr className="border-b border-border align-top last:border-0">
                <th scope="row" className="py-3 pe-4 text-start font-medium text-foreground">Initial state</th>
                <td className="py-3 pe-4">Silently preselects a full variant (Moss / L) the shopper never chose</td>
                <td className="py-3">No silent size selection; add stays disabled until the shopper completes a choice</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted-foreground">
          Method: two isolated agents, identical brief and data; agent B
          additionally received the three context.json files. Artifacts
          mounted verbatim (see repo history). Both are competent builds —
          the difference is exactly the commerce knowledge the context layer
          encodes.
        </p>
      </section>

      <section className="max-w-3xl space-y-3">
        <h2 className="text-lg font-semibold tracking-tight">
          Things to try in both panels
        </h2>
        <ul className="list-disc space-y-1.5 ps-5 text-sm text-muted-foreground">
          <li>Select Sand, then size L (that combination is out of stock) — what happens to your selection? Is the reason explained?</li>
          <li>Look at Clay (every size out of stock) — is it visible, and does it say why it can't be chosen?</li>
          <li>Select Moss / M (the sale variant) — how is the old price conveyed? Screen-reader users hear two bare numbers unless labeled.</li>
          <li>Press Tab and the arrow keys inside the Color row — radio-group semantics vs individual buttons.</li>
          <li>Click add-to-cart and watch the feedback cycle (busy → confirmation), then try double-clicking during the request.</li>
        </ul>
      </section>
    </main>
  );
}

import type { Metadata } from "next";
import "./demo-theme.css";
import { Chrome } from "./chrome";
import { StoreProvider } from "./lib/store";

export const metadata: Metadata = {
  title: { absolute: "Field Supply, a shopcn demo store", template: "%s | Field Supply" },
  description:
    "A full multi-page storefront assembled entirely from shopcn registry components, restyled by one brand.json.",
};

/**
 * The demo store runs on the SAME site as the docs but under its own brand:
 * .demo-theme re-declares every CSS variable, so all registry components
 * restyle inside this subtree — the one-file re-theme story, live.
 */
export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="demo-theme bg-background text-foreground">
      <StoreProvider>
        <Chrome>{children}</Chrome>
      </StoreProvider>
    </div>
  );
}

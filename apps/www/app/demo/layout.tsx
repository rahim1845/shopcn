import type { Metadata } from "next";
import "./demo-theme.css";

export const metadata: Metadata = {
  title: "Field Supply — shopcn demo store",
  description:
    "Fictional store assembled entirely from shopcn registry components, restyled by one brand.json.",
};

/**
 * The demo store runs on the SAME site but under its own brand: .demo-theme
 * re-declares every CSS variable, so all registry components restyle inside
 * this subtree — the one-file re-theme story, live on one page.
 */
export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return <div className="demo-theme bg-background text-foreground">{children}</div>;
}

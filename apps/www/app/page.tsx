import Link from "next/link";
import { FEATURED } from "@/lib/component-groups";
import { galleryItems } from "@/lib/gallery";
import { installCommand, REGISTRY_URL } from "@/lib/site";
import { TileGrid } from "./components/component-tile";
import { CopyButton } from "./copy-button";
import { HomeSections } from "./home-sections";
import { ThemeDock } from "./site-theme";

const SETUP_PROMPT = [
  "Use shopcn for the store UI in this project. It is a shadcn-compatible registry of commerce components.",
  `1. Add the MCP server ${REGISTRY_URL}/api/mcp, or read ${REGISTRY_URL}/registry.json if you can't use MCP.`,
  `2. Before building any store UI, look for a matching component and install it, e.g. ${installCommand("product-card")}`,
  "3. Read meta.shopcn.context in the component's JSON and follow its states, behavior, a11y and antiPatterns.",
].join("\n");

export default function Home() {
  const items = galleryItems();
  const featured = FEATURED.flatMap((name) => items.find((i) => i.name === name) ?? []);

  return (
    <main>
        <section className="relative isolate px-4 pb-20 pt-20 text-center sm:px-6 md:pb-28 md:pt-32">
          <div aria-hidden="true" className="site-dots absolute inset-0 -z-10" />
          <h1 className="mx-auto max-w-3xl text-balance text-[2.75rem] font-semibold leading-[1.04] tracking-[-0.045em] sm:text-6xl md:text-7xl">
            The shadcn registry for stores
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground">
            {items.length} commerce components your <span className="text-foreground">AI agent builds with correctly</span>{" "}
            and you can <span className="text-foreground">restyle without code</span>.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-2.5">
            <Link
              href="/components"
              className="rounded-full bg-foreground px-6 py-3 font-medium text-background transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Browse components
            </Link>
            <CopyButton
              text={SETUP_PROMPT}
              label="Copy agent prompt"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--tile)] px-6 py-3 font-medium transition-colors hover:bg-[var(--tile-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
        </section>

        <section aria-labelledby="gallery" className="mx-auto max-w-[88rem] px-4 sm:px-6">
          <h2 id="gallery" className="sr-only">
            Live components
          </h2>
          <TileGrid items={featured} swipe />
          <div className="mt-10 flex justify-center">
            <Link
              href="/components"
              className="rounded-full bg-[var(--tile)] px-6 py-3 font-medium transition-colors hover:bg-[var(--tile-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              See all {items.length} components
            </Link>
          </div>
          <ThemeDock />
        </section>

        <HomeSections />
      </main>
  );
}

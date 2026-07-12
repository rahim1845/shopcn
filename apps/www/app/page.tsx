import Link from "next/link";
import { listItemNames } from "@/lib/registry-data";

const REGISTRY_URL = process.env.REGISTRY_URL ?? "http://localhost:3000";

/**
 * Hero. Layout is deliberately minimal-typographic — visual design direction
 * is the founder's call (§7); this is structure, not final art direction.
 */
export default function Home() {
  const itemCount = listItemNames().length;

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-10 px-6 py-20">
      <div className="space-y-5">
        <p className="font-mono text-xs text-muted-foreground">
          open source · MIT · built on shadcn/ui
        </p>
        <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
          The shadcn registry for stores.
        </h1>
        <p className="max-w-xl text-pretty text-lg text-muted-foreground">
          AI agents build with it correctly. Owners re-theme it without code.
          Commerce components that encode a decade of documented checkout-UX
          fixes — so nobody re-guesses them.
        </p>
      </div>

      <pre className="overflow-x-auto rounded-lg border border-border bg-muted p-4 text-sm">
        {`npx shadcn@latest add ${REGISTRY_URL}/r/variant-selector.json`}
      </pre>

      <div className="grid gap-6 sm:grid-cols-3">
        <div className="space-y-1.5">
          <h2 className="text-sm font-semibold">Components</h2>
          <p className="text-sm text-muted-foreground">
            Typed, tested, WCAG 2.1 AA, RTL-safe. Every state designed, from
            out-of-stock to skeleton.
          </p>
        </div>
        <div className="space-y-1.5">
          <h2 className="text-sm font-semibold">Theming</h2>
          <p className="text-sm text-muted-foreground">
            One brand.json → contrast-checked OKLCH ramps → the whole system
            restyles. AA enforced by the generator.
          </p>
        </div>
        <div className="space-y-1.5">
          <h2 className="text-sm font-semibold">Context for AI</h2>
          <p className="text-sm text-muted-foreground">
            Every component ships context.json: purpose, states, behavior,
            anti-patterns. Served via registry + MCP.
          </p>
        </div>
      </div>

      <nav className="flex flex-wrap gap-4 text-sm">
        <Link href="/components" className="underline underline-offset-4">
          Browse components
        </Link>
        <a href="http://localhost:3001" className="underline underline-offset-4">
          Demo store
        </a>
        <a href={`${REGISTRY_URL}/registry.json`} className="underline underline-offset-4">
          registry.json
        </a>
        <span className="text-muted-foreground">
          MCP: <code className="font-mono text-xs">{REGISTRY_URL}/api/mcp</code>
        </span>
      </nav>

      <p className="text-xs text-muted-foreground">
        {itemCount} registry items live · full inventory: 38 components ·{" "}
        <a
          href="https://github.com/shadcn-ui/ui"
          rel="noopener noreferrer"
          className="underline underline-offset-4"
        >
          built on shadcn/ui
        </a>
      </p>
    </main>
  );
}

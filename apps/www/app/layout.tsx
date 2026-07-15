import type { Metadata } from "next";
import Link from "next/link";
import "./theme.css";

export const metadata: Metadata = {
  title: "shopcn — the shadcn registry for stores",
  description:
    "Open-source, AI-native e-commerce design system built on shadcn/ui. AI agents build with it correctly; owners re-theme it without code.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      {/* Browser extensions inject attributes onto <body> (cz-shortcut-listen,
          data-*, etc.). Scope the suppression to <body> so those don't trip a
          dev hydration error, while real mismatches deeper in the tree still surface. */}
      <body
        suppressHydrationWarning
        className="min-h-screen bg-background font-sans text-foreground antialiased"
      >
        <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
          <nav className="mx-auto flex h-14 max-w-5xl items-center gap-6 px-4 text-sm">
            <Link href="/" className="font-semibold tracking-tight">
              shopcn
            </Link>
            <Link
              href="/components"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Components
            </Link>
            <Link
              href="/demo"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Demo store
            </Link>
            <a
              href="/registry.json"
              className="ms-auto font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              registry.json
            </a>
            <span className="hidden font-mono text-xs text-muted-foreground sm:inline">
              /api/mcp
            </span>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}

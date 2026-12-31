import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
      <h1 className="text-balance text-4xl font-semibold tracking-[-0.035em] md:text-5xl">This page isn&rsquo;t in stock</h1>
      <p className="mt-4 text-pretty text-lg text-muted-foreground">
        The link may be old, or the address has a typo. Everything we have is one click away.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-2.5">
        <Link
          href="/components"
          className="rounded-full bg-foreground px-6 py-3 font-medium text-background transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Browse components
        </Link>
        <Link
          href="/"
          className="rounded-full bg-[var(--tile)] px-6 py-3 font-medium transition-colors hover:bg-[var(--tile-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Go home
        </Link>
      </div>
    </main>
  );
}

import Link from "next/link";

/**
 * Placeholder home page — the real hero lands at build-order step 8.
 * For now it documents the live endpoints so the registry is usable.
 */
export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-6 px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">shopcn</h1>
      <p className="text-muted-foreground">
        The shadcn registry for stores — AI agents build with it correctly,
        owners re-theme it without code. Docs and hero are under construction;
        the registry is live:
      </p>
      <ul className="space-y-2 font-mono text-sm">
        <li>
          <Link className="underline underline-offset-4" href="/registry.json">
            /registry.json
          </Link>{" "}
          — index
        </li>
        <li>
          <Link className="underline underline-offset-4" href="/r/variant-selector.json">
            /r/&#123;name&#125;.json
          </Link>{" "}
          — items (components, commerce-types, theme-default)
        </li>
      </ul>
      <pre className="overflow-x-auto rounded-md bg-muted p-4 text-xs">
        {`npx shadcn@latest add ${
          process.env.NEXT_PUBLIC_REGISTRY_URL ?? "http://localhost:3000"
        }/r/variant-selector.json`}
      </pre>
    </main>
  );
}

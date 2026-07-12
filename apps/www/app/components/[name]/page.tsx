/**
 * Component docs page — rendered 100% from context.json (plus the live demo).
 * No manual per-component edits, by definition (brief §7 step 5): the same
 * file that teaches AI agents generates this page.
 */

import Link from "next/link";
import { notFound } from "next/navigation";
import { listItemNames, loadItem } from "@/lib/registry-data";
import { DemoLoader } from "./demo-loader";

const REGISTRY_URL = process.env.REGISTRY_URL ?? "http://localhost:3000";

export const dynamicParams = false;

export function generateStaticParams() {
  return listItemNames()
    .filter((name) => loadItem(name)?.meta?.shopcn?.context)
    .map((name) => ({ name }));
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1.5 ps-5 text-sm text-muted-foreground">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export default async function ComponentPage({
  params,
}: {
  params: Promise<{ name: string }>;
}) {
  const { name } = await params;
  const item = loadItem(name);
  const context = item?.meta?.shopcn?.context;
  if (!item || !context) notFound();

  return (
    <main className="mx-auto max-w-3xl space-y-10 px-6 py-12">
      <nav className="text-sm text-muted-foreground">
        <Link href="/components" className="hover:text-foreground">
          Components
        </Link>{" "}
        / {context.name}
      </nav>

      <header className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight">{item.title}</h1>
        <p className="text-muted-foreground">{context.purpose}</p>
        <pre className="overflow-x-auto rounded-md bg-muted p-3 text-xs">
          {`npx shadcn@latest add ${REGISTRY_URL}/r/${context.name}.json`}
        </pre>
      </header>

      <Section title="Demo">
        <div className="rounded-lg border border-border p-6">
          <DemoLoader name={context.name} />
        </div>
      </Section>

      <Section title="When to use">
        <Bullets items={context.whenToUse} />
      </Section>

      <Section title="When not to use">
        <ul className="space-y-1.5 text-sm text-muted-foreground">
          {context.whenNotToUse.map((entry) => (
            <li key={entry.situation}>
              {entry.situation} —{" "}
              <Link
                href={`/components/${entry.useInstead}`}
                className="font-mono text-xs text-foreground underline underline-offset-4"
              >
                {entry.useInstead}
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Anatomy">
        <table className="w-full text-sm">
          <tbody>
            {context.anatomy.map((part) => (
              <tr key={part.part} className="border-t border-border">
                <td className="w-40 py-2 pe-4 align-top font-medium">{part.part}</td>
                <td className="py-2 text-muted-foreground">{part.role}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section title="States">
        <table className="w-full text-sm">
          <tbody>
            {Object.entries(context.states).map(([state, description]) => (
              <tr key={state} className="border-t border-border">
                <td className="w-40 py-2 pe-4 align-top font-mono text-xs">{state}</td>
                <td className="py-2 text-muted-foreground">{description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section title="Behavior">
        <Bullets items={context.behavior} />
      </Section>

      <Section title="Data contract">
        <p className="text-sm text-muted-foreground">
          Consumes:{" "}
          <span className="font-mono text-xs text-foreground">
            {context.dataContract.consumes.join(", ")}
          </span>
        </p>
        {context.dataContract.emits.length > 0 ? (
          <p className="text-sm text-muted-foreground">
            Emits:{" "}
            <span className="font-mono text-xs text-foreground">
              {context.dataContract.emits.join("; ")}
            </span>
          </p>
        ) : null}
      </Section>

      <Section title="Anti-patterns">
        <Bullets items={context.antiPatterns} />
      </Section>

      <Section title="Accessibility">
        <Bullets items={context.a11y} />
      </Section>

      <Section title="Sources">
        <ul className="space-y-1 text-sm">
          {context.patterns.map((pattern) => (
            <li key={pattern.source} className="text-muted-foreground">
              {pattern.pattern} —{" "}
              <a
                href={pattern.source}
                rel="noopener noreferrer"
                target="_blank"
                className="break-all underline underline-offset-4"
              >
                {pattern.source}
              </a>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Pairs with">
        <p className="flex flex-wrap gap-2">
          {context.pairsWith.map((pair) => {
            const exists = loadItem(pair)?.meta?.shopcn?.context;
            return exists ? (
              <Link
                key={pair}
                href={`/components/${pair}`}
                className="rounded-md bg-muted px-2 py-1 font-mono text-xs underline-offset-4 hover:underline"
              >
                {pair}
              </Link>
            ) : (
              <span
                key={pair}
                className="rounded-md bg-muted px-2 py-1 font-mono text-xs text-muted-foreground"
                title="Planned — not yet in the registry"
              >
                {pair}
              </span>
            );
          })}
        </p>
      </Section>
    </main>
  );
}

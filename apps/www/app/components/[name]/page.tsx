/**
 * Component docs page — rendered 100% from context.json + the registry JSON
 * (plus the live demo). No manual per-component edits, by definition (brief §7
 * step 5): the same files that teach AI agents generate this page. Playground
 * first, then the full context reference.
 */

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { demoStates, galleryItems } from "@/lib/gallery";
import { listItemNames, loadItem } from "@/lib/registry-data";
import { buildPrompt, installCommand } from "@/lib/site";
import { AnatomyDiagram } from "../anatomy-diagram";
import { TileGrid } from "../component-tile";
import { StateGallery } from "../state-gallery";
import { PreviewStage } from "./preview-stage";

export const dynamicParams = false;

export function generateStaticParams() {
  return listItemNames()
    .filter((name) => loadItem(name)?.meta?.shopcn?.context)
    .map((name) => ({ name }));
}

type Props = { params: Promise<{ name: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = loadItem((await params).name);
  return item ? { title: item.title, description: item.description } : {};
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-3 border-t border-border py-8 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-8">
      <h2 className="font-semibold tracking-tight">{title}</h2>
      <div className="max-w-3xl leading-relaxed text-muted-foreground">{children}</div>
    </section>
  );
}

function Visual({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-16">
      <h2 className="mb-6 text-2xl font-semibold tracking-[-0.025em]">{title}</h2>
      {children}
    </section>
  );
}

function Verdict({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[1.75rem] bg-[var(--tile)] p-6 lg:p-8">
      <h2 className="mb-5 text-lg font-semibold tracking-tight">{title}</h2>
      <ul className="list-none space-y-4 p-0">{children}</ul>
    </section>
  );
}

function VerdictItem({ good = false, children }: { good?: boolean; children: React.ReactNode }) {
  return (
    <li className="flex gap-3 leading-relaxed text-muted-foreground">
      <svg viewBox="0 0 24 24" aria-hidden="true" className={`mt-0.5 size-5 shrink-0 ${good ? "text-success" : "text-destructive"}`} fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
        <path d={good ? "m5 12.5 4.5 4.5L19 7.5" : "M7 7l10 10M17 7 7 17"} />
      </svg>
      <span>{children}</span>
    </li>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-2 ps-5 marker:text-border">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function Definitions({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="space-y-3">
      {rows.map(([term, detail]) => (
        <div key={term} className="grid gap-x-6 sm:grid-cols-[11rem_minmax(0,1fr)]">
          <dt className="break-words font-medium text-foreground">{term}</dt>
          <dd>{detail}</dd>
        </div>
      ))}
    </dl>
  );
}

export default async function ComponentPage({ params }: Props) {
  const { name } = await params;
  const item = loadItem(name);
  const context = item?.meta?.shopcn?.context;
  if (!item || !context) notFound();

  const all = galleryItems();
  const index = all.findIndex((i) => i.name === name);
  const previous = all[(index - 1 + all.length) % all.length]!;
  const next = all[(index + 1) % all.length]!;
  const pairs = all.filter((i) => context.pairsWith.includes(i.name));
  const { consumes, emits } = context.dataContract;
  const stepLink =
    "rounded-full px-3 py-1.5 transition-colors hover:bg-[var(--tile)] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <main className="mx-auto max-w-[88rem] px-4 pb-16 sm:px-6">
      <nav aria-label="Component" className="flex h-12 items-center text-sm font-medium text-muted-foreground">
        <Link href="/components" className={`-ms-3 me-auto ${stepLink}`}>
          <span aria-hidden="true">← </span>All components
        </Link>
        <Link href={`/components/${previous.name}`} className={stepLink} aria-label={`Previous: ${previous.title}`}>
          Previous
        </Link>
        <Link href={`/components/${next.name}`} className={`-me-3 ${stepLink}`} aria-label={`Next: ${next.title}`}>
          Next
        </Link>
      </nav>

      <PreviewStage
        name={context.name}
        title={item.title}
        install={installCommand(context.name)}
        files={item.files.map((f) => ({ path: f.path, content: f.content }))}
        prompt={buildPrompt(item.title, context)}
      />

      <p className="max-w-4xl text-pretty py-12 text-xl leading-relaxed tracking-[-0.01em] md:py-16 md:text-2xl md:leading-relaxed">
        {context.purpose}
      </p>

      <Visual title="Anatomy">
        <AnatomyDiagram key={name} name={name} title={item.title} parts={context.anatomy} />
      </Visual>

      <Visual title="States">
        <StateGallery key={name} name={name} states={Object.entries(context.states)} tabs={demoStates(name)} />
      </Visual>

      <div className="mb-16 grid gap-3.5 md:grid-cols-2">
        <Verdict title="Use it for">
          {context.whenToUse.map((use) => (
            <VerdictItem key={use} good>
              {use}
            </VerdictItem>
          ))}
        </Verdict>
        {context.whenNotToUse.length ? (
          <Verdict title="Pick something else for">
            {context.whenNotToUse.map((entry) => (
              <VerdictItem key={entry.situation}>
                {entry.situation}
                <span className="mt-1 block">
                  <span aria-hidden="true">→ </span>
                  <span className="sr-only">Use </span>
                  {all.some((i) => i.name === entry.useInstead) ? (
                    <Link href={`/components/${entry.useInstead}`} className="font-medium text-foreground underline underline-offset-4">
                      {entry.useInstead}
                    </Link>
                  ) : (
                    <span className="font-medium text-foreground">{entry.useInstead}</span>
                  )}
                </span>
              </VerdictItem>
            ))}
          </Verdict>
        ) : null}
      </div>

      <Section title="Behavior">
        <Bullets items={context.behavior} />
      </Section>
      <Section title="Accessibility">
        <Bullets items={context.a11y} />
      </Section>
      <Section title="Avoid">
        <Bullets items={context.antiPatterns} />
      </Section>
      <Section title="Data">
        <Definitions
          rows={[
            ["Consumes", consumes.length ? consumes.join(", ") : "Nothing"],
            ["Emits", emits.length ? emits.join("; ") : "Nothing"],
          ]}
        />
      </Section>
      <Section title="Sources">
        <ul className="space-y-2">
          {context.patterns.map((pattern) => (
            <li key={`${pattern.source}${pattern.pattern}`}>
              {pattern.pattern}{" "}
              <a href={pattern.source} rel="noopener noreferrer" target="_blank" className="break-all text-foreground underline underline-offset-4">
                {pattern.source.replace(/^https?:\/\/(www\.)?/, "").split("/")[0]}
              </a>
            </li>
          ))}
        </ul>
      </Section>

      {pairs.length ? (
        <section className="border-t border-border pt-12">
          <h2 className="mb-6 text-2xl font-semibold tracking-[-0.025em]">Pairs well with</h2>
          <TileGrid items={pairs} />
        </section>
      ) : null}
    </main>
  );
}

"use client";

/** The full gallery: every component live, by group, filtered or searched. */

import * as React from "react";
import { cn } from "@/lib/utils";
import { GROUPS, groupOf } from "@/lib/component-groups";
import { ThemeDock } from "../site-theme";
import { TileGrid } from "./component-tile";
import type { TileItem } from "./component-tile";

export function ComponentsIndex({ items }: { items: TileItem[] }) {
  const [query, setQuery] = React.useState("");
  const [group, setGroup] = React.useState("all");
  const top = React.useRef<HTMLDivElement>(null);
  const q = query.trim().toLowerCase();

  const found = items.filter((i) => !q || `${i.title} ${i.name} ${i.description}`.toLowerCase().includes(q));
  const sections = [...GROUPS.map(({ id, label }) => ({ id, label })), { id: "more", label: "More" }].filter((g) =>
    items.some((i) => groupOf(i.name) === g.id)
  );
  const inGroup = (id: string) => (id === "all" ? found : found.filter((i) => groupOf(i.name) === id));
  const filtered = inGroup(group);
  const browsing = group === "all" && !q;

  const choose = (id: string) => {
    setGroup(id);
    // Deep in the page, a shorter list would leave the visitor below its end.
    const el = top.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView();
  };

  return (
    <div>
      <div ref={top} className="scroll-mt-16" />
      {/* On phones the search row slides under the header and only the groups
          stay; it comes back while the field has focus. */}
      <div className="sticky top-3 z-30 -mx-4 mb-6 flex flex-col gap-3 bg-[var(--page)] px-4 py-3 has-[input:focus]:top-16 sm:-mx-6 sm:px-6 lg:top-16 lg:flex-row-reverse lg:items-center lg:justify-between">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search components"
          aria-label="Search components"
          className="h-10 w-full shrink-0 rounded-full bg-[var(--tile)] px-4 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:w-64"
        />
        <div
          role="group"
          aria-label="Filter by group"
          className="-mx-4 -my-1 flex gap-1.5 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:mx-0 lg:px-1"
        >
          {[{ id: "all", label: "All" }, ...sections].map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={group === c.id}
              onClick={() => choose(c.id)}
              className={cn(
                "flex h-10 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                group === c.id
                  ? "bg-foreground text-background"
                  : "bg-[var(--tile)] text-muted-foreground hover:text-foreground"
              )}
            >
              {c.label}
              <span aria-hidden="true" className={cn("text-xs tabular-nums", group === c.id && "opacity-70")}>
                {inGroup(c.id).length}
              </span>
            </button>
          ))}
        </div>
      </div>

      <p role="status" className="sr-only">
        {filtered.length} components shown
      </p>

      {filtered.length === 0 ? (
        <div className="flex h-72 flex-col items-center justify-center gap-4 rounded-[1.75rem] bg-[var(--tile)] text-center">
          <p className="text-muted-foreground">Nothing matches that search.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setGroup("all");
            }}
            className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Show all components
          </button>
        </div>
      ) : browsing ? (
        <div className="space-y-12 md:space-y-16">
          {sections.map((s) => (
            <section key={s.id} aria-labelledby={`group-${s.id}`}>
              <h2 id={`group-${s.id}`} className="mb-4 text-2xl font-semibold tracking-[-0.025em]">
                {s.label}
              </h2>
              <TileGrid items={inGroup(s.id)} swipe />
            </section>
          ))}
        </div>
      ) : (
        <>
          <h2 className="sr-only">Results</h2>
          <TileGrid items={filtered} />
        </>
      )}
      <ThemeDock />
    </div>
  );
}

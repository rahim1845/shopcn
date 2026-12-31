"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { CopyButton } from "../copy-button";
import { Demo, frameFor, frameStyle, stopDemoLinks } from "./demo-frame";

export interface TileItem {
  name: string;
  title: string;
  description: string;
  prompt: string;
}

/** Mounts its children shortly before they scroll into view, then keeps them. */
function NearScreen({ children }: { children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [near, setNear] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setNear(true);
      },
      { rootMargin: "800px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [near]);
  return <div ref={ref}>{near ? children : <div className="h-24 w-52" />}</div>;
}

/** A live, usable component on a quiet surface, with its prompt one click away. */
export function ComponentTile({ item }: { item: TileItem }) {
  const { width, zoom } = frameFor(item.name);
  return (
    <article className="site-motion relative flex h-[27rem] min-w-0 flex-col overflow-hidden rounded-[1.75rem] bg-[var(--tile)] transition-colors hover:bg-[var(--tile-hover)]">
      <div
        onClickCapture={stopDemoLinks}
        className="showcase flex min-h-0 flex-1 overflow-hidden px-5 pt-5 [align-items:safe_center] [justify-content:safe_center] [mask-image:linear-gradient(#000_calc(100%-2rem),transparent)]"
      >
        <div style={frameStyle(width, zoom)} className="demo-frame my-4 max-w-full rounded-2xl bg-card p-5 text-card-foreground shadow-sm ring-1 ring-foreground/5">
          <NearScreen>
            <Demo name={item.name} />
          </NearScreen>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 py-2 pe-3 ps-5">
        <h3 className="min-w-0 flex-1 text-sm font-medium">
          <Link
            href={`/components/${item.name}`}
            className="group/link flex min-h-11 items-center gap-1.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="truncate underline-offset-4 group-hover/link:underline">{item.title}</span>
            <svg aria-hidden="true" viewBox="0 0 16 16" className="site-motion size-3.5 shrink-0 text-muted-foreground transition-transform group-hover/link:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 3.500 10.500 8 6 12.500" />
            </svg>
          </Link>
        </h3>
        <CopyButton
          text={item.prompt}
          label="Copy prompt"
          ariaLabel={`Copy prompt for ${item.title}`}
          className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-[var(--page)] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>
    </article>
  );
}

/**
 * `swipe` turns the grid into one sideways row on phones, so a long gallery
 * stays a short page. The next tile peeks in to show there is more.
 */
export function TileGrid({ items, swipe = false }: { items: TileItem[]; swipe?: boolean }) {
  return (
    <ul
      className={cn(
        "grid list-none grid-cols-1 gap-3.5 p-0 md:grid-cols-2 xl:grid-cols-3",
        swipe &&
          "max-md:relative max-md:-mx-4 max-md:flex max-md:snap-x max-md:snap-mandatory max-md:scroll-px-4 max-md:overflow-x-auto max-md:px-4 max-md:[scrollbar-width:none] sm:max-md:-mx-6 sm:max-md:scroll-px-6 sm:max-md:px-6"
      )}
    >
      {items.map((item) => (
        <li key={item.name} className={cn("min-w-0", swipe && "max-md:w-[86%] max-md:shrink-0 max-md:snap-start")}>
          <ComponentTile item={item} />
        </li>
      ))}
    </ul>
  );
}

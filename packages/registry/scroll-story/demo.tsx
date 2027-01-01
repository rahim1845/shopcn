"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { ScrollStory } from "./scroll-story";
import type { StoryStep } from "./scroll-story";

const STATES = ["default", "loading"] as const;
type DemoState = (typeof STATES)[number];

const STEPS: StoryStep[] = [
  {
    id: "canvas",
    title: "It starts as plain canvas",
    text: "Eighteen ounce cotton, woven tight enough to stand up by itself.",
    image: { src: "/img/tote.webp", alt: "Waxed canvas tote bag" },
  },
  {
    id: "wax",
    title: "Then it gets waxed by hand",
    text: "Two coats, warmed in. Rain beads up and rolls off.",
    image: { src: "/img/look.webp", alt: "The tote with a cap and a steel bottle" },
  },
  {
    id: "carry",
    title: "And it carries the day",
    text: "Laptop, lunch and a bottle, with room for what you find on the way.",
    image: { src: "/img/bottle.webp", alt: "Insulated steel bottle" },
  },
];

export default function ScrollStoryDemo() {
  const [state, setState] = React.useState<DemoState>("default");

  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" aria-label="Component state" className="flex flex-wrap gap-1">
        {STATES.map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={state === s}
            onClick={() => setState(s)}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium",
              state === s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            {stateLabel(s)}
          </button>
        ))}
      </div>

      {/* On a real page the story scrolls with the page; here it gets its own box. */}
      <div tabIndex={0} role="group" aria-label="Scroll to follow the story" className="h-[30rem] overflow-y-auto rounded-2xl pe-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <ScrollStory title="How the tote is made" steps={STEPS} loading={state === "loading"}>
          <a href="/products/waxed-canvas-tote" className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
            Shop the tote
          </a>
        </ScrollStory>
      </div>
    </div>
  );
}

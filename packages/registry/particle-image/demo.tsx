"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { ParticleImage } from "./particle-image";

const STATES = ["default", "failed", "loading"] as const;
type DemoState = (typeof STATES)[number];

const COLORS = [
  { name: "Black", image: { src: "/img/tee.webp", alt: "Black heavyweight tee, front view" } },
  { name: "Sand", image: { src: "/img/tee-sand.webp", alt: "Sand heavyweight tee, front view" } },
];

const button =
  "min-h-10 rounded-full bg-muted px-4 text-sm font-medium hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default function ParticleImageDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [color, setColor] = React.useState(0);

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

      <div className="space-y-4">
        <ParticleImage
          image={state === "failed" ? { src: "/img/missing.webp", alt: "Black heavyweight tee" } : COLORS[color]!.image}
          loading={state === "loading"}
        />
        {state === "default" ? (
          <div role="group" aria-label="Color" className="flex justify-center gap-2">
            {COLORS.map((c, i) => (
              <button key={c.name} type="button" aria-pressed={i === color} onClick={() => setColor(i)} className={cn(button, "aria-pressed:bg-primary aria-pressed:text-primary-foreground")}>
                {c.name}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

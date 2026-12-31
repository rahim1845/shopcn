"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { stateLabel } from "@/lib/state-label";
import { VISUALS } from "@/lib/component-visuals";
import { frameFor } from "./demo-frame";
import { Specimen, specimenWidth, useNear } from "./specimen";

function StateCard({ name, state, detail, shown }: { name: string; state: string; detail: string; shown: boolean }) {
  const [ref, near] = useNear<HTMLLIElement>();
  const [room, setRoom] = useState(0);
  useEffect(() => {
    if (near && ref.current) setRoom(ref.current.clientWidth - 32);
  }, [near, ref]);

  const width = specimenWidth(name, state);
  const largest = VISUALS[name]?.frame ? 0.9 : Math.min(1.25, (frameFor(name).zoom ?? 1) * 0.92);
  return (
    <li ref={ref} className={cn("flex min-w-0 flex-col overflow-hidden rounded-[1.5rem] bg-[var(--tile)]", (width ?? 0) > 700 && "md:col-span-2")}>
      {shown ? (
        <div className={cn("flex overflow-hidden px-4 pt-4 [align-items:safe_center] [justify-content:safe_center] [mask-image:linear-gradient(#000_calc(100%-1.75rem),transparent)]", (width ?? 0) > 700 ? "h-40" : "h-64")}>
          {room ? <Specimen name={name} state={state} zoom={Math.min(largest, width ? room / width : largest)} /> : null}
        </div>
      ) : null}
      <div className="p-5 pt-3">
        <h3 className="font-medium">{stateLabel(state)}</h3>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{detail}</p>
      </div>
    </li>
  );
}

/** Every state from context.json, pictured. `tabs` are the demo's switches. */
export function StateGallery({ name, states, tabs }: { name: string; states: [string, string][]; tabs: string[] }) {
  const recipes = VISUALS[name]?.recipes ?? {};
  return (
    <ul className="grid list-none grid-cols-1 gap-3.5 p-0 [grid-auto-flow:dense] md:grid-cols-2 xl:grid-cols-3">
      {states.map(([state, detail]) => (
        <StateCard key={state} name={name} state={state} detail={detail} shown={state in recipes || tabs.includes(state)} />
      ))}
    </ul>
  );
}

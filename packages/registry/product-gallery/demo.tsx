"use client";

import * as React from "react";
import type { Image } from "@/lib/commerce-types";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { ProductGallery } from "./product-gallery";

const STATES = ["default", "variantDriven", "single", "loading"] as const;
type DemoState = (typeof STATES)[number];

const images: Image[] = [
  { src: "/img/tee.webp", alt: "Heavyweight tee, front" },
  { src: "/img/mug.webp", alt: "Stoneware mug pairing" },
  { src: "/img/tote.webp", alt: "Utility tote pairing" },
];

export default function ProductGalleryDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [lastEvent, setLastEvent] = React.useState("—");

  return (
    <div className="flex max-w-sm flex-col gap-6">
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

      <ProductGallery
        key={state}
        images={state === "single" ? [images[0]!] : images}
        activeImageSrc={state === "variantDriven" ? "/img/tote.webp" : undefined}
        loading={state === "loading"}
        onImageChange={(index) => setLastEvent(`onImageChange(${index})`)}
      />
      <p className="border-t pt-3 font-mono text-xs text-muted-foreground">last event → {lastEvent}</p>
    </div>
  );
}

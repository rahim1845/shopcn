"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { HeroCarousel } from "./hero-carousel";
import type { HeroSlide } from "./hero-carousel";

const STATES = ["default", "automatic", "singleSlide", "loading"] as const;
type DemoState = (typeof STATES)[number];

const SLIDES: HeroSlide[] = [
  {
    id: "field",
    image: { src: "/img/look.webp", alt: "Canvas tote, cap and steel bottle laid out together" },
    eyebrow: "New season",
    title: "Made for long days out",
    text: "Waxed canvas, heavy cotton and steel that lasts.",
    cta: "Shop the collection",
    href: "/collections/field",
  },
  {
    id: "tee",
    image: { src: "/img/tee-sand.webp", alt: "Sand heavyweight tee" },
    eyebrow: "Back in stock",
    title: "The tee that keeps its shape",
    text: "240 gram organic cotton, now in Sand.",
    cta: "See the tee",
    href: "/products/heavyweight-organic-tee",
  },
  {
    id: "tote",
    image: { src: "/img/tote.webp", alt: "Waxed canvas tote bag" },
    title: "One bag for all of it",
    text: "It shrugs off rain and looks better every year.",
    cta: "See the tote",
    href: "/products/waxed-canvas-tote",
  },
];

export default function HeroCarouselDemo() {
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

      <HeroCarousel
        key={state}
        label="Featured collections"
        slides={state === "singleSlide" ? SLIDES.slice(0, 1) : SLIDES}
        autoPlayMs={state === "automatic" ? 5000 : undefined}
        loading={state === "loading"}
      />
    </div>
  );
}

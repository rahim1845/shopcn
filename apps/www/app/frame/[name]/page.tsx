import type { Metadata } from "next";
import { VISUALS } from "@/lib/component-visuals";
import { FrameSpecimen } from "../../components/specimen";

/** Bare window for the few demos that can't be shown inline. Embedded only. */
export const metadata: Metadata = { robots: { index: false } };
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.entries(VISUALS)
    .filter(([, visual]) => visual.frame)
    .map(([name]) => ({ name }));
}

export default async function FramePage({ params }: { params: Promise<{ name: string }> }) {
  return <FrameSpecimen name={(await params).name} />;
}

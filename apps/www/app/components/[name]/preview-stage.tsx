"use client";

/**
 * The playground: one surface holding a large stage and its controls.
 * Its controls restyle the card on the stage and nothing else on the site. The demo's own state switcher is docked to
 * the bottom of the stage by site.css; the demo file itself is untouched.
 */

import * as React from "react";
import { IntensityProvider } from "@/lib/motion";
import type { Intensity } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { CopyButton } from "../../copy-button";
import { AccentSwatches, MAX_RADIUS, useScopedTheme } from "../../site-theme";
import { Demo, frameFor, frameStyle, stopDemoLinks } from "../demo-frame";

export interface SourceFile {
  path: string;
  content: string;
}

type ViewId = "preview" | "code" | "prompt";
type WidthId = "fit" | "phone" | "full";

const VIEWS: { id: ViewId; label: string }[] = [
  { id: "preview", label: "Preview" },
  { id: "code", label: "Code" },
  { id: "prompt", label: "Prompt" },
];
const WIDTHS: { id: WidthId; label: string }[] = [
  { id: "fit", label: "Fit" },
  { id: "phone", label: "Phone" },
  { id: "full", label: "Full" },
];

const MOTION: { id: Intensity; label: string }[] = [
  { id: "none", label: "None" },
  { id: "calm", label: "Calm" },
  { id: "bold", label: "Bold" },
];

const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function Segment<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={cn("flex rounded-full bg-foreground/[0.07] p-1", className)}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={cn(
            "flex-1 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
            focus,
            value === o.id ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Control({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground">{label}</p>
      {children}
    </div>
  );
}

export function PreviewStage({
  name,
  title,
  install,
  files,
  prompt,
}: {
  name: string;
  title: string;
  install: string;
  files: SourceFile[];
  prompt: string;
}) {
  const { ref: card, theme, ownSurface, changed, change, reset } = useScopedTheme<HTMLDivElement>();
  const [view, setView] = React.useState<ViewId>("preview");
  const [width, setWidth] = React.useState<WidthId>("fit");
  const [motion, setMotion] = React.useState<Intensity>("calm");
  const [fileIdx, setFileIdx] = React.useState(0);
  const file = files[fileIdx] ?? files[0];

  const dirty = width !== "fit" || motion !== "calm" || changed;
  const moves = files.some((f) => f.content.includes('"@/lib/motion"'));

  const cardWidth = width === "full" ? "100%" : width === "phone" ? 390 : frameFor(name).width;

  return (
    <section
      aria-label={`${title} playground`}
      className="show-surface grid overflow-hidden rounded-[2rem] p-1.5 text-foreground min-[820px]:h-[calc(100svh-9rem)] min-[820px]:max-h-[52rem] min-[820px]:min-h-[38rem] min-[820px]:grid-cols-[minmax(0,1fr)_19rem]"
    >
      <div className="stage relative flex min-h-[32rem] min-w-0 flex-col min-[820px]:min-h-0">
        <div className="flex items-center justify-between gap-2 p-3">
          <Segment label="View" options={VIEWS} value={view} onChange={setView} />
          {view === "preview" ? null : (
            <CopyButton
              key={view}
              text={view === "code" ? (file?.content ?? "") : prompt}
              label={view === "code" ? "Copy code" : "Copy prompt"}
              className={cn("inline-flex items-center gap-2 rounded-full bg-foreground/[0.07] px-4 py-2 text-sm font-medium transition-colors hover:bg-foreground/15", focus)}
            />
          )}
        </div>

        {/* Stays mounted while hidden so the demo keeps its state. */}
        <div
          hidden={view !== "preview"}
          onClickCapture={stopDemoLinks}
          className={cn(
            "min-h-0 flex-1 overflow-auto px-4 pb-4 pt-2 max-sm:mb-28 sm:mb-16 sm:px-6",
            view === "preview" && "flex [align-items:safe_center] [justify-content:safe_center]"
          )}
        >
          <div ref={card} style={frameStyle(cardWidth)} className={cn("demo-frame max-w-full rounded-[calc(var(--radius)+1.5rem)] p-6 text-foreground", ownSurface && "bg-background")}>
            <IntensityProvider value={motion}>
              <Demo name={name} />
            </IntensityProvider>
          </div>
        </div>

        {view === "code" ? (
          <div className="flex min-h-0 flex-1 flex-col px-3 pb-3">
            {files.length > 1 ? (
              <div role="group" aria-label="Files" className="flex flex-wrap gap-1 pb-2">
                {files.map((f, i) => (
                  <button
                    key={f.path}
                    type="button"
                    aria-pressed={i === fileIdx}
                    onClick={() => setFileIdx(i)}
                    className={cn("rounded-full px-3 py-1 font-mono text-xs", focus, i === fileIdx ? "bg-foreground/15 text-foreground" : "text-muted-foreground hover:text-foreground")}
                  >
                    {f.path.split("/").pop()}
                  </button>
                ))}
              </div>
            ) : null}
            <pre tabIndex={0} aria-label="Source code" className={cn("max-h-[34rem] min-h-0 flex-1 overflow-auto rounded-2xl bg-[var(--panel)] p-5 font-mono text-xs leading-relaxed text-foreground min-[820px]:max-h-none", focus)}>
              <code>{file?.content ?? "No source available."}</code>
            </pre>
          </div>
        ) : null}

        {view === "prompt" ? (
          <div className="flex min-h-0 flex-1 px-3 pb-3">
            <pre tabIndex={0} aria-label="Agent prompt" className={cn("max-h-[34rem] flex-1 overflow-auto whitespace-pre-wrap rounded-2xl bg-[var(--panel)] p-5 font-mono text-xs leading-relaxed text-foreground min-[820px]:max-h-none", focus)}>
              {prompt}
            </pre>
          </div>
        ) : null}
      </div>

      <div className="flex flex-col gap-6 overflow-y-auto rounded-[1.65rem] bg-[var(--panel)] p-5">
        <div className="flex min-h-8 items-center justify-between gap-2">
          <h1 className="text-lg font-semibold tracking-tight">{title}</h1>
          {dirty ? (
            <button
              type="button"
              onClick={() => {
                setWidth("fit");
                setMotion("calm");
                reset();
              }}
              className={cn("rounded-full px-2.5 py-1 text-sm text-muted-foreground hover:text-foreground", focus)}
            >
              Reset
            </button>
          ) : null}
        </div>

        <Control label="Appearance">
          <Segment
            label="Appearance"
            options={[
              { id: "light", label: "Light" },
              { id: "dark", label: "Dark" },
            ]}
            value={theme.dark ? "dark" : "light"}
            onChange={(v) => change({ dark: v === "dark" })}
          />
        </Control>
        <Control label="Accent">
          <AccentSwatches accent={theme.accent} onChange={(accent) => change({ accent })} />
        </Control>
        <Control label="Width">
          <Segment label="Width" options={WIDTHS} value={width} onChange={setWidth} />
        </Control>
        {moves ? (
          <Control label="Motion">
            <Segment label="Motion" options={MOTION} value={motion} onChange={setMotion} />
          </Control>
        ) : null}
        <label className="relative flex h-11 shrink-0 items-center justify-between overflow-hidden rounded-xl bg-foreground/[0.05] px-3.5 text-sm focus-within:ring-2 focus-within:ring-ring">
          <span aria-hidden="true" className="absolute inset-y-0 start-0 border-e-2 border-foreground/45 bg-foreground/[0.08]" style={{ width: `calc((100% - 3.75rem) * ${theme.radius / MAX_RADIUS})` }} />
          <span className="relative text-muted-foreground">Radius</span>
          <span className="relative font-medium tabular-nums">{Math.round(theme.radius * 16)}px</span>
          <input
            type="range"
            min={0}
            max={MAX_RADIUS}
            step={0.125}
            value={theme.radius}
            aria-label="Corner radius"
            aria-valuetext={`${Math.round(theme.radius * 16)} pixels`}
            onChange={(e) => change({ radius: Number(e.target.value) })}
            className="absolute inset-0 size-full cursor-ew-resize opacity-0"
          />
        </label>

        <div className="mt-auto space-y-2 pt-2">
          <CopyButton
            text={prompt}
            label="Copy prompt"
            className={cn("flex w-full items-center justify-center gap-2 rounded-full bg-foreground px-4 py-3 text-sm font-semibold text-background transition-opacity hover:opacity-85", focus)}
          />
          <CopyButton
            text={install}
            label="Copy install command"
            className={cn("flex w-full items-center justify-center gap-2 rounded-full bg-foreground/[0.07] px-4 py-3 text-sm font-medium transition-colors hover:bg-foreground/15", focus)}
          />
        </div>
      </div>
    </section>
  );
}

"use client";

/**
 * slide-to-confirm — a deliberate gesture for a step that is hard to undo.
 * Contract in ./context.json. Dragging is never the only way: pressing the
 * handle twice (tap, click, Enter or Space) confirms too.
 */

import * as React from "react";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  idle: "Slide to confirm",
  handle: (idle: string) => `${idle}, or press twice`,
  armed: "Press again to confirm",
  busy: "Confirming…",
  success: "Confirmed",
  error: "That didn't go through. Please try again.",
};

/**
 * The gap around the handle, in px. Every size below comes from --handle and
 * this gap, so the handle stays centered whatever text size the browser uses.
 * The outline is a shadow: a real border rounds differently on scaled screens
 * and pushes the handle off center.
 */
const PAD = 4;
/** Never below a 44px target; grows a little with larger text. */
const HANDLE = "[--handle:clamp(44px,2.75rem,56px)]";
const TRACK = "h-[calc(var(--handle)+8px)]";
/** Share of the track that counts as all the way. */
const DONE_AT = 0.92;

type Phase = "idle" | "busy" | "success" | "error";

export interface SlideToConfirmProps extends Omit<React.ComponentPropsWithoutRef<"div">, "children"> {
  /** Runs once per confirmation; a rejected promise shows the error state. */
  onConfirm?: () => Promise<void> | void;
  disabled?: boolean;
  loading?: boolean;
  /** Put the consequence in `idle`: "Slide to pay $35.00". */
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export function SlideToConfirm({
  onConfirm,
  disabled = false,
  loading = false,
  labels: labelOverrides,
  className,
  ...rest
}: SlideToConfirmProps) {
  // A drag ends with a click of its own, which must not count as a press.
  const justDragged = React.useRef(false);
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const track = React.useRef<HTMLDivElement>(null);
  const drag = React.useRef<{ startX: number; room: number; sign: 1 | -1; moved: boolean } | null>(null);
  const [offset, setOffset] = React.useState<number | null>(null);
  const [armed, setArmed] = React.useState(false);
  const [phase, setPhase] = React.useState<Phase>("idle");

  if (loading) {
    return <div aria-hidden="true" className={cn(HANDLE, TRACK, "w-full animate-pulse rounded-full bg-muted", className)} />;
  }

  const locked = disabled || phase === "busy" || phase === "success";

  const confirm = async () => {
    setArmed(false);
    setOffset(null);
    setPhase("busy");
    try {
      await onConfirm?.();
      setPhase("success");
    } catch {
      setPhase("error");
    }
  };

  const onPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    justDragged.current = false;
    if (locked || event.button !== 0 || !track.current) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    drag.current = {
      startX: event.clientX,
      room: track.current.clientWidth - event.currentTarget.offsetWidth - PAD * 2,
      sign: getComputedStyle(track.current).direction === "rtl" ? -1 : 1,
      moved: false,
    };
  };
  const onPointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    const current = drag.current;
    if (!current) return;
    const travelled = (event.clientX - current.startX) * current.sign;
    if (!current.moved && Math.abs(travelled) < 4) return;
    current.moved = true;
    setArmed(false);
    setOffset(Math.min(Math.max(travelled, 0), current.room));
  };
  const onPointerUp = () => {
    const current = drag.current;
    drag.current = null;
    if (!current?.moved) return;
    justDragged.current = true;
    if (offset !== null && offset >= current.room * DONE_AT) void confirm();
    else setOffset(null);
  };
  const onClick = () => {
    const dragged = justDragged.current;
    justDragged.current = false;
    if (locked || dragged) return;
    if (armed) void confirm();
    else setArmed(true);
  };

  const atEnd = phase === "busy" || phase === "success";
  const start = atEnd ? `calc(100% - var(--handle) - ${PAD}px)` : `${PAD + (offset ?? 0)}px`;
  const text =
    phase === "busy" ? labels.busy : phase === "success" ? labels.success : armed ? labels.armed : labels.idle;
  const glide = offset === null && "transition-all duration-300 ease-out motion-reduce:transition-none";

  return (
    <div className={cn("w-full space-y-2", className)} {...rest}>
      <div
        ref={track}
        className={cn(
          HANDLE,
          TRACK,
          "relative select-none overflow-hidden rounded-full bg-muted shadow-[inset_0_0_0_1px_var(--input)]",
          // Around the track, so it doesn't fill the gap beside the handle.
          "has-[button:focus-visible]:ring-2 has-[button:focus-visible]:ring-ring has-[button:focus-visible]:ring-offset-2 has-[button:focus-visible]:ring-offset-background",
          disabled && "opacity-70"
        )}
      >
        <span
          aria-hidden="true"
          className={cn("absolute inset-y-0 start-0 rounded-full bg-primary", glide)}
          style={{ width: atEnd ? "100%" : offset ? `calc(var(--handle) + ${offset + PAD * 2}px)` : "0px" }}
        />
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-0 grid place-items-center px-[calc(var(--handle)+12px)] text-center text-sm font-medium leading-tight",
            atEnd ? "text-primary-foreground" : "text-foreground"
          )}
          style={{ opacity: offset === null ? 1 : Math.max(0, 1 - offset / 90) }}
        >
          {text}
        </span>
        <button
          type="button"
          aria-label={armed ? labels.armed : atEnd ? text : labels.handle(labels.idle)}
          disabled={disabled}
          aria-disabled={(!disabled && locked) || undefined}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            drag.current = null;
            setOffset(null);
          }}
          onClick={onClick}
          onBlur={() => setArmed(false)}
          onKeyDown={(event) => {
            justDragged.current = false;
            if (event.key === "Escape") setArmed(false);
          }}
          className={cn(
            "absolute top-[4px] grid size-[var(--handle)] touch-none place-items-center rounded-full bg-background text-foreground focus-visible:outline-none",
            !atEnd && "ring-1 ring-foreground/10",
            !locked && "cursor-grab active:cursor-grabbing",
            armed && "bg-primary text-primary-foreground",
            glide
          )}
          style={{ insetInlineStart: start }}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className={cn("size-[45%]", phase === "busy" ? "animate-spin" : phase !== "success" && "rtl:-scale-x-100")}
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {phase === "busy" ? (
              <path d="M10 3a7 7 0 1 1-7 7" />
            ) : phase === "success" ? (
              <path d="m4.500 10.500 3.500 3.500 7.500-8" />
            ) : (
              <path d="M4 10h12M11 5l5 5-5 5" />
            )}
          </svg>
        </button>
      </div>
      <p role="status" className={phase === "error" ? "text-sm text-destructive" : "sr-only"}>
        {phase === "error" ? labels.error : armed || atEnd ? text : ""}
      </p>
    </div>
  );
}

"use client";

/**
 * review-form — stars first, then words. Contract in ./context.json. The
 * stars are five native radio buttons.
 */

import * as React from "react";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  title: (product: string) => `Review ${product}`,
  rating: "Your rating",
  stars: ["Poor", "Fair", "Average", "Good", "Excellent"],
  star: (count: number, meaning: string) => `${count} star${count === 1 ? "" : "s"}, ${meaning}`,
  headline: "Headline",
  optional: "optional",
  body: "Your review",
  bodyHint: "What did you like or dislike? How do you use it?",
  left: (count: number) => `${count} characters left`,
  name: "Name shown with your review",
  submit: "Post review",
  busy: "Posting…",
  success: "Thanks for your review",
  successNote: "It will appear here once we've checked it.",
  error: "Your review wasn't posted. Nothing you wrote is lost, so please try again.",
  ratingMissing: "Choose a star rating",
  bodyMissing: (min: number) => `Write at least ${min} characters`,
  nameMissing: "Enter a name",
};

export interface ReviewDraft {
  rating: number;
  headline: string;
  body: string;
  name: string;
}

export interface ReviewFormProps extends Omit<React.ComponentPropsWithoutRef<"form">, "onSubmit"> {
  productTitle: string;
  /** Send it to your server. Reject to show the error and keep the text. */
  onSubmit?: (review: ReviewDraft) => Promise<void> | void;
  /** Known shopper: fills in the name. */
  defaultName?: string;
  /** From a "rate it" link in an email. */
  defaultRating?: number;
  minLength?: number;
  maxLength?: number;
  loading?: boolean;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

type Field = "rating" | "body" | "name";
const ORDER: Field[] = ["rating", "body", "name"];
const STAR = "M10 1.700l2.560 5.190 5.730.830-4.150 4.040.980 5.700L10 14.770l-5.120 2.690.980-5.700L1.710 7.720l5.730-.830z";

export function ReviewForm({
  productTitle,
  onSubmit,
  defaultName = "",
  defaultRating = 0,
  minLength = 20,
  maxLength = 1000,
  loading = false,
  labels: labelOverrides,
  className,
  ...rest
}: ReviewFormProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const id = React.useId();
  const form = React.useRef<HTMLFormElement>(null);
  const done = React.useRef<HTMLDivElement>(null);
  const [draft, setDraft] = React.useState<ReviewDraft>({
    // Often read from an email link, so anything but a whole star is no choice.
    rating: [1, 2, 3, 4, 5].includes(defaultRating) ? defaultRating : 0,
    headline: "",
    body: "",
    name: defaultName,
  });
  const [hover, setHover] = React.useState(0);
  const [errors, setErrors] = React.useState<Partial<Record<Field, string>>>({});
  const [phase, setPhase] = React.useState<"idle" | "busy" | "success" | "error">("idle");

  // The form is gone after success; focus would fall back to <body>.
  React.useEffect(() => {
    if (phase === "success") done.current?.focus();
  }, [phase]);

  if (loading) {
    return (
      <div aria-hidden="true" className={cn("space-y-4", className)}>
        <div className="h-9 w-44 animate-pulse rounded-md bg-muted" />
        <div className="h-10 animate-pulse rounded-md bg-muted" />
        <div className="h-28 animate-pulse rounded-md bg-muted" />
        <div className="h-11 animate-pulse rounded-md bg-muted" />
      </div>
    );
  }

  if (phase === "success") {
    return (
      <div ref={done} role="status" tabIndex={-1} className={cn("space-y-1 rounded-lg bg-muted p-6 text-center outline-none", className)}>
        <p className="font-semibold">{labels.success}</p>
        <p className="text-sm text-muted-foreground">{labels.successNote}</p>
      </div>
    );
  }

  const set = (patch: Partial<ReviewDraft>) => {
    setDraft((old) => ({ ...old, ...patch }));
    // Clear a message as soon as the field changes; check again on submit.
    setErrors((old) => {
      const next = { ...old };
      for (const key of Object.keys(patch)) delete next[key as Field];
      return next;
    });
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (phase === "busy") return;
    const found: Partial<Record<Field, string>> = {};
    if (draft.rating === 0) found.rating = labels.ratingMissing;
    if (draft.body.trim().length < minLength) found.body = labels.bodyMissing(minLength);
    if (draft.name.trim() === "") found.name = labels.nameMissing;
    setErrors(found);
    const first = ORDER.find((field) => found[field]);
    if (first) {
      form.current?.querySelector<HTMLElement>(`[data-field=${first}]`)?.focus();
      return;
    }
    setPhase("busy");
    try {
      await onSubmit?.({
        rating: draft.rating,
        headline: draft.headline.trim(),
        body: draft.body.trim(),
        name: draft.name.trim(),
      });
      setPhase("success");
    } catch {
      setPhase("error");
    }
  };

  const shown = hover || draft.rating;
  const input =
    "w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive";
  const message = (field: Field) =>
    errors[field] ? (
      <p id={`${id}-${field}-error`} className="text-sm text-destructive">
        {errors[field]}
      </p>
    ) : null;
  const wiring = (field: Field, extra?: string) => ({
    "data-field": field,
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": [errors[field] ? `${id}-${field}-error` : null, extra].filter(Boolean).join(" ") || undefined,
  });
  const remaining = maxLength - draft.body.length;

  return (
    <form
      ref={form}
      noValidate
      aria-label={labels.title(productTitle)}
      onSubmit={(event) => void submit(event)}
      className={cn("space-y-5", className)}
      {...rest}
    >
      <fieldset className="space-y-1.5">
        <legend className="text-sm font-medium">{labels.rating}</legend>
        <div className="flex items-center gap-3">
          <div className="-ms-1 flex" onMouseLeave={() => setHover(0)}>
            {labels.stars.map((meaning, i) => {
              const value = i + 1;
              return (
                <label
                  key={value}
                  onMouseEnter={() => setHover(value)}
                  className="cursor-pointer rounded-md p-1 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
                >
                  <input
                    type="radio"
                    name={`${id}-rating`}
                    value={value}
                    checked={draft.rating === value}
                    onChange={() => set({ rating: value })}
                    aria-label={labels.star(value, meaning)}
                    {...wiring("rating")}
                    // The first missing field is focused through data-field;
                    // only the first star should answer to it.
                    data-field={value === 1 ? "rating" : undefined}
                    className="sr-only"
                  />
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    className={cn(
                      "size-8 transition-colors motion-reduce:transition-none",
                      value <= shown ? "fill-primary stroke-primary" : "fill-transparent stroke-muted-foreground"
                    )}
                    strokeWidth={1.25}
                    strokeLinejoin="round"
                  >
                    <path d={STAR} />
                  </svg>
                </label>
              );
            })}
          </div>
          <span aria-hidden="true" className="text-sm text-muted-foreground">
            {shown > 0 ? labels.stars[shown - 1] : ""}
          </span>
        </div>
        {message("rating")}
      </fieldset>

      <div className="space-y-1.5">
        <label htmlFor={`${id}-headline`} className="text-sm font-medium">
          {labels.headline} <span className="font-normal text-muted-foreground">({labels.optional})</span>
        </label>
        <input
          id={`${id}-headline`}
          value={draft.headline}
          maxLength={80}
          onChange={(event) => set({ headline: event.target.value })}
          className={cn(input, "h-10")}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor={`${id}-body`} className="text-sm font-medium">
          {labels.body}
        </label>
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">
          {labels.bodyHint}
        </p>
        <textarea
          id={`${id}-body`}
          rows={4}
          value={draft.body}
          maxLength={maxLength}
          onChange={(event) => set({ body: event.target.value })}
          {...wiring("body", `${id}-hint`)}
          className={cn(input, "resize-y py-2")}
        />
        {message("body")}
        {remaining <= 100 ? (
          <p role="status" className="text-xs text-muted-foreground">
            {labels.left(remaining)}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <label htmlFor={`${id}-name`} className="text-sm font-medium">
          {labels.name}
        </label>
        <input
          id={`${id}-name`}
          value={draft.name}
          autoComplete="nickname"
          onChange={(event) => set({ name: event.target.value })}
          {...wiring("name")}
          className={cn(input, "h-10")}
        />
        {message("name")}
      </div>

      <div className="space-y-2">
        <button
          type="submit"
          aria-disabled={phase === "busy" || undefined}
          className="inline-flex h-11 w-full items-center justify-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 aria-disabled:opacity-80"
        >
          {phase === "busy" ? labels.busy : labels.submit}
        </button>
        <p role="alert" className="text-sm text-destructive empty:hidden">
          {phase === "error" ? labels.error : ""}
        </p>
      </div>
    </form>
  );
}

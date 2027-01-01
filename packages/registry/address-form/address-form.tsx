"use client";

/**
 * address-form — GOV.UK-pattern address collection. Contract in
 * ./context.json.
 */

import * as React from "react";
import type { Address } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  name: "Full name",
  line1: "Address line 1",
  line2: "Address line 2",
  city: "Town or city",
  region: "State, province or region",
  postalCode: "Postal or ZIP code",
  countryCode: "Country",
  phone: "Phone",
  optional: "(optional)",
  submit: "Save address",
  submitting: "Saving…",
  errorSummaryTitle: "There's a problem",
};

export type AddressField =
  | "name"
  | "line1"
  | "line2"
  | "city"
  | "region"
  | "postalCode"
  | "countryCode"
  | "phone";

export interface AddressFormProps {
  /** Prefill (edit flows). */
  defaultValue?: Partial<Address>;
  /** {code, name} pairs — the consumer owns the country list. */
  countries: Array<{ code: string; name: string }>;
  /** Server/schema validation results; presence switches the invalid state. */
  errors?: Partial<Record<AddressField, string>>;
  onSubmit?: (address: Address) => void;
  /** Scopes autocomplete tokens: "shipping" | "billing". */
  autocompleteSection?: "shipping" | "billing";
  submitting?: boolean;
  loading?: boolean;
  labels?: Partial<typeof DEFAULT_LABELS>;
  className?: string;
}

const OPTIONAL_FIELDS: ReadonlySet<AddressField> = new Set([
  "line2",
  "region",
  "postalCode",
  "phone",
]);

const FIELD_ORDER: AddressField[] = [
  "name",
  "line1",
  "line2",
  "city",
  "region",
  "postalCode",
  "countryCode",
  "phone",
];

const AUTOCOMPLETE: Record<AddressField, string> = {
  name: "name",
  line1: "address-line1",
  line2: "address-line2",
  city: "address-level2",
  region: "address-level1",
  postalCode: "postal-code",
  countryCode: "country",
  phone: "tel",
};

export function AddressForm({
  defaultValue,
  countries,
  errors = {},
  onSubmit,
  autocompleteSection,
  submitting = false,
  loading = false,
  labels: labelOverrides,
  className,
}: AddressFormProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const baseId = React.useId();
  const summaryRef = React.useRef<HTMLDivElement>(null);
  const errorEntries = FIELD_ORDER.filter((f) => errors[f]).map((f) => [f, errors[f]!] as const);

  // GOV.UK error summary: receives focus when errors arrive, and again when
  // another attempt comes back with the same problems.
  const errorsKey = errorEntries.map(([f]) => f).join(",");
  const lastKey = React.useRef("");
  const lastErrors = React.useRef(errors);
  const resubmitted = React.useRef(false);
  React.useEffect(() => {
    if (submitting) return;
    const answered = resubmitted.current && errors !== lastErrors.current;
    if (errorsKey && (errorsKey !== lastKey.current || answered)) summaryRef.current?.focus();
    if (answered) resubmitted.current = false;
    lastKey.current = errorsKey;
    lastErrors.current = errors;
  }, [errorsKey, errors, submitting]);

  if (loading) {
    return (
      <div aria-busy="true" role="group" aria-label={labels.submit} className={cn("space-y-3", className)}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} aria-hidden="true" className="space-y-1">
            <div className="h-3.5 w-24 animate-pulse rounded bg-muted" />
            <div className="h-9 animate-pulse rounded-md bg-muted" />
          </div>
        ))}
      </div>
    );
  }

  const ac = (token: string) =>
    autocompleteSection ? `${autocompleteSection} ${token}` : token;
  const fieldId = (f: AddressField) => `${baseId}-${f}`;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    resubmitted.current = true;
    const data = new FormData(event.currentTarget);
    const get = (f: AddressField) => {
      const value = String(data.get(f) ?? "").trim();
      return value === "" ? undefined : value;
    };
    onSubmit?.({
      name: get("name"),
      line1: get("line1") ?? "",
      line2: get("line2"),
      city: get("city") ?? "",
      region: get("region"),
      postalCode: get("postalCode"),
      countryCode: get("countryCode") ?? "",
      phone: get("phone"),
    });
  };

  const inputCls = (f: AddressField) =>
    cn(
      "h-9 w-full rounded-md border bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      errors[f] ? "border-destructive" : "border-input"
    );

  const renderLabel = (f: AddressField) => (
    <label htmlFor={fieldId(f)} className="text-sm font-medium">
      {labels[f]}
      {OPTIONAL_FIELDS.has(f) ? (
        <span className="ms-1 font-normal text-muted-foreground">{labels.optional}</span>
      ) : null}
    </label>
  );

  const renderError = (f: AddressField) =>
    errors[f] ? (
      <p id={`${fieldId(f)}-error`} className="text-sm text-destructive">
        {errors[f]}
      </p>
    ) : null;

  const textField = (f: Exclude<AddressField, "countryCode">, type = "text") => (
    <div className="space-y-1">
      {renderLabel(f)}
      <input
        id={fieldId(f)}
        name={f}
        type={type}
        defaultValue={(defaultValue?.[f] as string | undefined) ?? ""}
        autoComplete={ac(AUTOCOMPLETE[f])}
        readOnly={submitting}
        aria-invalid={errors[f] ? true : undefined}
        aria-describedby={errors[f] ? `${fieldId(f)}-error` : undefined}
        className={inputCls(f)}
      />
      {renderError(f)}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} noValidate className={cn("space-y-4", className)}>
      {errorEntries.length > 0 ? (
        <div
          ref={summaryRef}
          role="alert"
          tabIndex={-1}
          className="rounded-md border border-destructive p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <p className="mb-2 text-sm font-semibold text-destructive">{labels.errorSummaryTitle}</p>
          <ul className="list-disc space-y-1 ps-5 text-sm">
            {errorEntries.map(([f, message]) => (
              <li key={f}>
                <a
                  href={`#${fieldId(f)}`}
                  className="text-destructive underline underline-offset-2"
                  onClick={(event) => {
                    event.preventDefault();
                    document.getElementById(fieldId(f))?.focus();
                  }}
                >
                  {message}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {textField("name")}
      {textField("line1")}
      {textField("line2")}
      <div className="grid gap-4 sm:grid-cols-2">
        {textField("city")}
        {textField("region")}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {textField("postalCode")}
        <div className="space-y-1">
          {renderLabel("countryCode")}
          <select
            id={fieldId("countryCode")}
            name="countryCode"
            defaultValue={defaultValue?.countryCode ?? ""}
            autoComplete={ac(AUTOCOMPLETE.countryCode)}
            disabled={submitting}
            aria-invalid={errors.countryCode ? true : undefined}
            aria-describedby={errors.countryCode ? `${fieldId("countryCode")}-error` : undefined}
            className={cn(inputCls("countryCode"), "appearance-auto")}
          >
            <option value="" disabled>
              —
            </option>
            {countries.map((country) => (
              <option key={country.code} value={country.code}>
                {country.name}
              </option>
            ))}
          </select>
          {renderError("countryCode")}
        </div>
      </div>
      {textField("phone", "tel")}

      <button
        type="submit"
        aria-disabled={submitting || undefined}
        className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 aria-disabled:opacity-70"
      >
        {submitting ? labels.submitting : labels.submit}
      </button>
    </form>
  );
}

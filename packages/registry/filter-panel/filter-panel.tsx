"use client";

/**
 * filter-panel — faceted filtering. Contract in ./context.json.
 */

import * as React from "react";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  panel: "Filters",
  clearAll: "Clear all",
  removeFilter: (group: string, option: string) => `Remove filter: ${group}: ${option}`,
};

export interface FilterOption {
  value: string;
  label: string;
  count?: number;
}

export interface FilterGroup {
  id: string;
  label: string;
  options: FilterOption[];
}

export type FilterSelection = Record<string, string[]>;

export interface FilterPanelProps {
  groups: FilterGroup[];
  selected: FilterSelection;
  onChange?: (selected: FilterSelection) => void;
  loading?: boolean;
  labels?: Partial<typeof DEFAULT_LABELS>;
  className?: string;
}

export function FilterPanel({
  groups,
  selected,
  onChange,
  loading = false,
  labels: labelOverrides,
  className,
}: FilterPanelProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const baseId = React.useId();
  // User-controlled disclosure state; open by default, never auto-changed.
  const [closed, setClosed] = React.useState<Set<string>>(new Set());

  if (loading) {
    return (
      <div aria-busy="true" role="group" aria-label={labels.panel} className={cn("space-y-4", className)}>
        {[0, 1].map((g) => (
          <div key={g} aria-hidden="true" className="space-y-2">
            <div className="h-4 w-20 animate-pulse rounded bg-muted" />
            {[0, 1, 2].map((o) => (
              <div key={o} className="h-4 w-32 animate-pulse rounded bg-muted" />
            ))}
          </div>
        ))}
      </div>
    );
  }

  const toggleValue = (groupId: string, value: string) => {
    const current = selected[groupId] ?? [];
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    onChange?.({ ...selected, [groupId]: next });
  };

  const chips = groups.flatMap((group) =>
    (selected[group.id] ?? []).map((value) => ({
      group,
      option: group.options.find((o) => o.value === value) ?? { value, label: value },
    }))
  );

  return (
    <div className={cn("space-y-4", className)} aria-label={labels.panel} role="group">
      {chips.length > 0 ? (
        <div className="flex flex-wrap items-center gap-1.5">
          {chips.map(({ group, option }) => (
            <button
              key={`${group.id}:${option.value}`}
              type="button"
              aria-label={labels.removeFilter(group.label, option.label)}
              onClick={() => toggleValue(group.id, option.value)}
              className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-1 text-xs font-medium hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {option.label}
              <span aria-hidden="true">✕</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => onChange?.({})}
            className="text-xs text-muted-foreground underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
          >
            {labels.clearAll}
          </button>
        </div>
      ) : null}

      {groups.map((group) => {
        const isOpen = !closed.has(group.id);
        const regionId = `${baseId}-${group.id}`;
        return (
          <div key={group.id} className="border-b border-border pb-3">
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={regionId}
              onClick={() =>
                setClosed((prev) => {
                  const next = new Set(prev);
                  if (next.has(group.id)) next.delete(group.id);
                  else next.add(group.id);
                  return next;
                })
              }
              className="flex w-full items-center justify-between py-1 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
            >
              {group.label}
              <span aria-hidden="true" className="text-muted-foreground">
                {isOpen ? "−" : "+"}
              </span>
            </button>
            <div id={regionId} hidden={!isOpen} className="mt-2 space-y-1.5">
              {group.options.map((option) => {
                const checked = (selected[group.id] ?? []).includes(option.value);
                const zero = option.count === 0;
                return (
                  <label
                    key={option.value}
                    className={cn(
                      "flex cursor-pointer items-center gap-2 text-sm",
                      zero && "text-muted-foreground opacity-70"
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleValue(group.id, option.value)}
                      className="accent-primary"
                    />
                    <span className="min-w-0 flex-1">{option.label}</span>
                    {option.count !== undefined ? (
                      <span className="text-xs tabular-nums text-muted-foreground">
                        {option.count}
                      </span>
                    ) : null}
                  </label>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

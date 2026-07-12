"use client";

/**
 * product-description-tabs — sectioned PDP content on Radix Tabs.
 * Contract in ./context.json.
 */

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils";

export interface DescriptionSection {
  id: string;
  label: string;
  content: React.ReactNode;
}

export interface ProductDescriptionTabsProps {
  sections: DescriptionSection[];
  defaultSectionId?: string;
  onSectionChange?: (id: string) => void;
  loading?: boolean;
  className?: string;
}

export function ProductDescriptionTabs({
  sections,
  defaultSectionId,
  onSectionChange,
  loading = false,
  className,
}: ProductDescriptionTabsProps) {
  if (loading) {
    return (
      <div aria-busy="true" role="group" aria-label="Loading content" className={cn("flex flex-col gap-4", className)}>
        <div aria-hidden="true" className="flex gap-4 border-b border-border pb-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-4 w-20 animate-pulse rounded bg-muted" />
          ))}
        </div>
        <div aria-hidden="true" className="space-y-2">
          <div className="h-3.5 w-full animate-pulse rounded bg-muted" />
          <div className="h-3.5 w-5/6 animate-pulse rounded bg-muted" />
          <div className="h-3.5 w-2/3 animate-pulse rounded bg-muted" />
        </div>
      </div>
    );
  }

  if (sections.length === 0) return null;

  // A one-tab tablist is noise — render heading + content directly.
  if (sections.length === 1) {
    const only = sections[0]!;
    return (
      <section className={className}>
        <h3 className="mb-2 text-sm font-semibold tracking-tight">{only.label}</h3>
        <div className="text-sm text-muted-foreground">{only.content}</div>
      </section>
    );
  }

  return (
    <TabsPrimitive.Root
      defaultValue={defaultSectionId ?? sections[0]!.id}
      onValueChange={(id) => onSectionChange?.(id)}
      className={className}
    >
      <TabsPrimitive.List className="flex flex-wrap gap-1 border-b border-border">
        {sections.map((section) => (
          <TabsPrimitive.Trigger
            key={section.id}
            value={section.id}
            className={cn(
              "-mb-px border-b-2 border-transparent px-3 py-2 text-sm font-medium text-muted-foreground transition-colors",
              "hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              "data-[state=active]:border-primary data-[state=active]:text-foreground"
            )}
          >
            {section.label}
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>
      {sections.map((section) => (
        <TabsPrimitive.Content
          key={section.id}
          value={section.id}
          className="pt-4 text-sm text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {section.content}
        </TabsPrimitive.Content>
      ))}
    </TabsPrimitive.Root>
  );
}

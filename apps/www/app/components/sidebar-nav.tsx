"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export interface SidebarGroup {
  title: string;
  links: Array<{ label: string; href: string; external?: boolean }>;
}

export function SidebarNav({ groups }: { groups: SidebarGroup[] }) {
  const pathname = usePathname();
  // The full list is 40+ links. Left expanded on mobile it buries the page
  // content two screens down, so collapse it behind a disclosure below md;
  // from md up the sidebar is always shown and the toggle is hidden.
  const [open, setOpen] = React.useState(false);
  const navId = React.useId();

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={navId}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between rounded-md border border-border px-3 py-2 text-sm font-medium md:hidden"
      >
        Browse docs
        <span aria-hidden="true" className="text-muted-foreground">
          {open ? "−" : "+"}
        </span>
      </button>
      <nav
        id={navId}
        aria-label="Docs"
        className={cn("flex-col gap-6 md:flex", open ? "flex pt-4 md:pt-0" : "hidden")}
      >
      {groups.map((group) => (
        <div key={group.title}>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {group.title}
          </p>
          <ul className="flex flex-col gap-0.5">
            {group.links.map((link) => {
              const active = pathname === link.href;
              const cls = cn(
                "block rounded-md px-2 py-1.5 text-sm transition-colors",
                active
                  ? "bg-muted font-medium text-foreground"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              );
              return (
                <li key={link.href}>
                  {link.external ? (
                    <a href={link.href} className={cls}>
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className={cls}
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      </nav>
    </>
  );
}

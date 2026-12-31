"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { GITHUB_URL } from "@/lib/site";
import { isDemoStore, ThemeToggle } from "./site-theme";

const LINKS = [
  { href: "/components", label: "Components" },
  { href: "/demo", label: "Demo store" },
];

export function SiteHeader() {
  const pathname = usePathname();
  if (pathname.startsWith("/frame/")) return null;
  // The demo store has a header of its own, and a page gets one banner.
  const Bar = isDemoStore(pathname) ? "div" : "header";
  return (
    <Bar className="sticky top-0 z-40 bg-[var(--page)]">
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-[88rem] items-center gap-1 px-4 text-sm sm:px-6">
        <Link href="/" className="me-3 rounded-md text-base font-semibold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:me-5">
          shopcn
        </Link>
        {LINKS.map((link) => {
          const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "whitespace-nowrap rounded-full px-3 py-1.5 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active ? "bg-[var(--tile)] text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {link.label}
            </Link>
          );
        })}
        <div className="ms-auto flex items-center gap-1.5">
          {isDemoStore(pathname) ? null : <ThemeToggle />}
          <a
            href={GITHUB_URL}
            className="hidden rounded-full bg-foreground px-4 py-2 font-medium text-background transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:block"
          >
            GitHub
          </a>
        </div>
      </nav>
    </Bar>
  );
}

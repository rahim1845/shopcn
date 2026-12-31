"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GITHUB_URL, REGISTRY_URL } from "@/lib/site";
import { CopyButton } from "./copy-button";
import { isDemoStore } from "./site-theme";

const link =
  "inline-flex min-h-9 items-center rounded-md hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function SiteFooter() {
  const pathname = usePathname();
  // The demo store brings its own footer; frames are embedded previews.
  if (isDemoStore(pathname) || pathname.startsWith("/frame/")) return null;
  return (
    <footer className="mx-auto mt-20 max-w-[88rem] px-4 pb-10 text-sm text-muted-foreground sm:px-6">
      <div className="flex flex-col gap-x-6 gap-y-3 border-t border-border pt-6 md:flex-row md:items-center">
        <p className="me-auto">Open source, MIT. Built on shadcn/ui.</p>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5">
          <Link href="/components" className={link}>Components</Link>
          <Link href="/comparison" className={link}>With and without</Link>
          <Link href="/demo" className={link}>Demo store</Link>
          <a href="/registry.json" className={link}>registry.json</a>
          <CopyButton text={`${REGISTRY_URL}/api/mcp`} label="Copy MCP address" className={`${link} gap-1.5`} />
          <a href={GITHUB_URL} className={link}>GitHub</a>
        </nav>
      </div>
    </footer>
  );
}

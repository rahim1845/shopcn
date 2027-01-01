"use client";

/**
 * The theme of the whole docs site. Dark, accent and radius live on <html>,
 * so every live component restyles together. The demo store has its own brand
 * and is left alone. A component page's playground starts from this theme but
 * keeps its own changes to itself (see useScopedTheme).
 */

import * as React from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export const ACCENTS = [
  { id: "ink", label: "Ink", swatch: "linear-gradient(135deg, oklch(0.22 0.008 286) 50%, oklch(0.96 0.003 286) 50%)" },
  { id: "blue", label: "Blue", swatch: "oklch(0.52 0.21 262)" },
  { id: "emerald", label: "Emerald", swatch: "oklch(0.5 0.12 157)" },
  { id: "violet", label: "Violet", swatch: "oklch(0.51 0.23 292)" },
  { id: "rose", label: "Rose", swatch: "oklch(0.54 0.21 15)" },
  { id: "amber", label: "Amber", swatch: "oklch(0.8 0.155 78)" },
] as const;

export type AccentId = (typeof ACCENTS)[number]["id"];
export interface SiteTheme {
  dark: boolean;
  accent: AccentId;
  radius: number;
}

export const DEFAULT_THEME: SiteTheme = { dark: false, accent: "ink", radius: 0.625 };
export const MAX_RADIUS = 1.5;
const KEY = "shopcn-theme";

/* Runs before first paint so a saved theme never flashes. */
export const THEME_SCRIPT = `(function(){try{if(/^\\/demo(\\/|$)/.test(location.pathname))return;var t=JSON.parse(localStorage.getItem("${KEY}")||"{}"),d=document.documentElement;if(t.dark===true)d.classList.add("dark");if(/^[a-z]+$/.test(t.accent||""))d.setAttribute("data-accent",t.accent);if(typeof t.radius==="number")d.style.setProperty("--radius",Math.min(${MAX_RADIUS},Math.max(0,t.radius))+"rem")}catch(e){}})()`;

let current: SiteTheme | null = null;
const listeners = new Set<() => void>();

function load(): SiteTheme {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<SiteTheme>;
    return {
      dark: raw.dark === true,
      accent: ACCENTS.some((a) => a.id === raw.accent) ? raw.accent! : DEFAULT_THEME.accent,
      radius:
        typeof raw.radius === "number" ? Math.min(MAX_RADIUS, Math.max(0, raw.radius)) : DEFAULT_THEME.radius,
    };
  } catch {
    return DEFAULT_THEME;
  }
}

const getSnapshot = () => (current ??= load());
const getServerSnapshot = () => DEFAULT_THEME;
const onStorage = (event: StorageEvent) => {
  if (event.key !== KEY && event.key !== null) return;
  current = load();
  listeners.forEach((fn) => fn());
};
/* The storage event carries changes to other tabs and to embedded frames. */
const subscribe = (fn: () => void) => {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
};

export function setSiteTheme(patch: Partial<SiteTheme>) {
  current = { ...getSnapshot(), ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    /* storage blocked: the theme still applies for this visit */
  }
  listeners.forEach((fn) => fn());
}

export function useSiteTheme(): SiteTheme {
  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export const isDemoStore = (pathname: string) => pathname === "/demo" || pathname.startsWith("/demo/");

/** Mirrors the store onto <html>; mounted once in the root layout. */
export function ThemeSync() {
  const theme = useSiteTheme();
  const demo = isDemoStore(usePathname());
  React.useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme.dark && !demo);
    if (demo) {
      root.removeAttribute("data-accent");
      root.style.removeProperty("--radius");
    } else {
      root.setAttribute("data-accent", theme.accent);
      root.style.setProperty("--radius", `${theme.radius}rem`);
    }
  }, [theme, demo]);
  return null;
}

function applyScope(el: HTMLElement, theme: SiteTheme) {
  el.classList.toggle("dark", theme.dark);
  el.classList.toggle("light", !theme.dark);
  el.setAttribute("data-accent", theme.accent);
  el.style.setProperty("--radius", `${theme.radius}rem`);
}

/**
 * A theme for one element only: the site's, plus local changes that never
 * leave it. Put `ref` on the element. Dialogs opened from it render directly
 * in <body>, outside the element, so they are given the same theme there.
 */
export function useScopedTheme<T extends HTMLElement>() {
  const site = useSiteTheme();
  const [changes, setChanges] = React.useState<Partial<SiteTheme>>({});
  const ref = React.useRef<T>(null);
  const { dark, accent, radius } = { ...site, ...changes };

  React.useLayoutEffect(() => {
    const theme = { dark, accent, radius };
    if (ref.current) applyScope(ref.current, theme);
    const themePortals = () => {
      for (const el of document.body.children) {
        if (el instanceof HTMLElement && el.matches("[role=dialog], [data-state].fixed")) applyScope(el, theme);
      }
    };
    themePortals();
    const observer = new MutationObserver(themePortals);
    observer.observe(document.body, { childList: true });
    return () => observer.disconnect();
  }, [dark, accent, radius]);

  return {
    ref,
    theme: { dark, accent, radius } satisfies SiteTheme,
    /** Light on a dark site or the reverse: it can't be read without its own background. */
    ownSurface: dark !== site.dark,
    changed: dark !== site.dark || accent !== site.accent || radius !== site.radius,
    change: (patch: Partial<SiteTheme>) => setChanges((prev) => ({ ...prev, ...patch })),
    reset: () => setChanges({}),
  };
}

export function ThemeToggle({ className }: { className?: string }) {
  const { dark } = useSiteTheme();
  return (
    <button
      type="button"
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => setSiteTheme({ dark: !dark })}
      className={cn(
        "grid size-9 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-[var(--tile)] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
    >
      <svg viewBox="0 0 24 24" className="size-[1.125rem]" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {dark ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </>
        ) : (
          <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z" />
        )}
      </svg>
    </button>
  );
}

export function AccentSwatches({
  accent,
  onChange,
}: {
  accent: AccentId;
  onChange: (accent: AccentId) => void;
}) {
  return (
    <div role="group" aria-label="Accent color" className="flex items-center gap-1">
      {ACCENTS.map((a) => (
        <button
          key={a.id}
          type="button"
          aria-pressed={accent === a.id}
          aria-label={a.label}
          title={a.label}
          onClick={() => onChange(a.id)}
          className={cn(
            "grid size-7 place-items-center rounded-full border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            accent === a.id ? "border-foreground" : "border-transparent"
          )}
        >
          <span className="size-[1.125rem] rounded-full ring-1 ring-inset ring-black/10" style={{ background: a.swatch }} />
        </button>
      ))}
    </div>
  );
}

/** Floating dock on the galleries: restyle the whole wall while you scroll. */
export function ThemeDock() {
  const theme = useSiteTheme();
  return (
    <div className="pointer-events-none sticky bottom-5 z-30 mt-6 flex justify-center px-4">
      <div
        role="group"
        aria-label="Restyle every component"
        className="pointer-events-auto flex items-center gap-3 rounded-full border border-border bg-[var(--page)] py-1.5 pe-1.5 ps-4 shadow-lg shadow-black/10"
      >
        <AccentSwatches accent={theme.accent} onChange={(accent) => setSiteTheme({ accent })} />
        <span aria-hidden="true" className="h-5 w-px bg-border" />
        <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <span className="hidden sm:inline">Radius</span>
          <input
            type="range"
            min={0}
            max={MAX_RADIUS}
            step={0.125}
            value={theme.radius}
            aria-label="Corner radius"
            onChange={(e) => setSiteTheme({ radius: Number(e.target.value) })}
            className="h-1 w-16 cursor-pointer accent-foreground sm:w-24"
          />
        </label>
        <ThemeToggle className="bg-[var(--tile)]" />
      </div>
    </div>
  );
}

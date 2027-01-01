/**
 * Read-only access to the generated registry (public/r/*.json) for the MCP
 * endpoint and docs pages.
 *
 * Security posture: `name` is untrusted input from MCP clients. It is
 * validated against a strict slug pattern AND resolved paths are verified to
 * stay inside the registry directory — no traversal, no absolute paths, and
 * nothing outside the generated JSON can be read through this module.
 */

import { readdirSync, readFileSync } from "node:fs";
import { join, resolve, sep } from "node:path";
import type { ComponentContext } from "@/lib/context-schema";

const NAME_PATTERN = /^[a-z][a-z0-9-]{0,63}$/;

export interface RegistryItemFile {
  path: string;
  type: string;
  target?: string;
  content: string;
}

export interface RegistryItemJson {
  name: string;
  type: string;
  title: string;
  description: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files: RegistryItemFile[];
  meta?: { shopcn?: { context?: ComponentContext } };
  cssVars?: Record<string, Record<string, string>>;
}

function registryDir(): string {
  return resolve(process.cwd(), "public", "r");
}

/**
 * The files can't change once the site is built, so a live server reads each
 * one once. Every search goes through all of them. In development they are
 * read fresh, because `build:registry` may have just rewritten them.
 */
const CACHE = process.env.NODE_ENV === "production";
let cachedNames: string[] | null = null;
const cachedItems = new Map<string, RegistryItemJson>();

/** All item names available in the generated registry. */
export function listItemNames(): string[] {
  if (cachedNames) return [...cachedNames];
  const names = readdirSync(registryDir())
    .filter((f) => f.endsWith(".json") && f !== "registry.json")
    .map((f) => f.replace(/\.json$/, ""))
    .sort();
  if (CACHE) cachedNames = names;
  return [...names];
}

/** Loads one item; returns null for invalid or unknown names. */
export function loadItem(name: string): RegistryItemJson | null {
  // registry.json sits in the same folder but is the index, not an item.
  if (!NAME_PATTERN.test(name) || name === "registry") return null;
  const cached = cachedItems.get(name);
  if (cached) return cached;
  const dir = registryDir();
  const file = resolve(join(dir, `${name}.json`));
  // Belt and suspenders after the pattern check: never leave the directory.
  if (!file.startsWith(dir + sep)) return null;
  try {
    const item = JSON.parse(readFileSync(file, "utf8")) as RegistryItemJson;
    if (CACHE) cachedItems.set(name, item);
    return item;
  } catch {
    return null;
  }
}

export interface SearchHit {
  name: string;
  type: string;
  title: string;
  description: string;
  score: number;
}

/**
 * Case-insensitive search over name, title, description and context fields
 * (purpose, whenToUse, pairsWith). Returns ranked hits, best first.
 */
export function searchItems(query: string, limit = 10): SearchHit[] {
  const q = query.trim().toLowerCase().slice(0, 200);
  if (q === "") return [];
  const terms = q.split(/\s+/).filter(Boolean);
  const hits: SearchHit[] = [];

  for (const name of listItemNames()) {
    const item = loadItem(name);
    if (!item) continue;
    const context = item.meta?.shopcn?.context;
    const haystacks: Array<[string, number]> = [
      [item.name, 5],
      [item.title, 4],
      [item.description, 2],
      [context?.purpose ?? "", 2],
      [(context?.whenToUse ?? []).join(" "), 1],
      [(context?.pairsWith ?? []).join(" "), 1],
    ];
    let score = 0;
    let found = 0;
    for (const term of terms) {
      const before = score;
      for (const [text, weight] of haystacks) {
        if (text.toLowerCase().includes(term)) score += weight;
      }
      if (score > before) found++;
    }
    // Covering the whole question beats repeating one of its words.
    score *= found / terms.length;
    if (score > 0) {
      hits.push({ name: item.name, type: item.type, title: item.title, description: item.description, score });
    }
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, Math.min(limit, 25));
}

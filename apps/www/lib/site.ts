/**
 * Site-level helpers: where the registry lives, and the copyable strings
 * (install command, agent prompts) derived from context.json.
 */

import type { ComponentContext } from "@/lib/context-schema";
import { REGISTRY_URL } from "@/lib/registry-url";

export { REGISTRY_URL };

export const GITHUB_URL = "https://github.com/rahim1845/shopcn";

export function installCommand(name: string): string {
  return `npx shadcn@latest add ${REGISTRY_URL}/r/${name}.json`;
}

/** Compact prompt for gallery tiles: points the agent at the full context. */
export function shortPrompt(name: string, title: string): string {
  return [
    `Add the shopcn "${title}" component to this project.`,
    `1. Run: ${installCommand(name)}`,
    `2. Read meta.shopcn.context in ${REGISTRY_URL}/r/${name}.json before using it, and follow its states, behavior, a11y and antiPatterns.`,
    `3. Wire it to real data through its typed props. Style it with the project's existing CSS tokens, not hard-coded colors.`,
  ].join("\n");
}

/** Full agent-ready brief, synthesised from the component's context.json. */
export function buildPrompt(title: string, context: ComponentContext): string {
  const l: string[] = [];
  l.push(`Use the shopcn "${title}" component (${context.name}).`, "");
  l.push(`Purpose: ${context.purpose}`, "");
  l.push(`Install: ${installCommand(context.name)}`, "");
  l.push("When to use:");
  context.whenToUse.forEach((w) => l.push(`- ${w}`));
  if (context.whenNotToUse.length) {
    l.push("", "When NOT to use:");
    context.whenNotToUse.forEach((e) => l.push(`- ${e.situation} → use "${e.useInstead}" instead`));
  }
  l.push("", "Anatomy:");
  context.anatomy.forEach((a) => l.push(`- ${a.part}: ${a.role}`));
  l.push("", "States:");
  Object.entries(context.states).forEach(([s, d]) => l.push(`- ${s}: ${d}`));
  l.push("", "Behavior:");
  context.behavior.forEach((b) => l.push(`- ${b}`));
  const { consumes, emits } = context.dataContract;
  l.push(
    "",
    `Data contract — consumes: ${consumes.length ? consumes.join(", ") : "none"}${
      emits.length ? `; emits: ${emits.join("; ")}` : ""
    }`
  );
  l.push("", "Accessibility:");
  context.a11y.forEach((a) => l.push(`- ${a}`));
  l.push("", "Avoid:");
  context.antiPatterns.forEach((a) => l.push(`- ${a}`));
  if (context.pairsWith.length) l.push("", `Pairs with: ${context.pairsWith.join(", ")}`);
  return l.join("\n");
}

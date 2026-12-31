import { readFileSync } from "node:fs";
import { join } from "node:path";
import { byInventoryOrder } from "@/lib/component-groups";
import { listItemNames, loadItem } from "@/lib/registry-data";
import { shortPrompt } from "@/lib/site";

/** Every documented component, in inventory order, ready for a gallery tile. */
export function galleryItems() {
  return listItemNames()
    .map((name) => loadItem(name))
    .filter((item) => item !== null)
    .filter((item) => item.meta?.shopcn?.context)
    .sort((a, b) => byInventoryOrder(a.name, b.name))
    .map((item) => ({
      name: item.name,
      title: item.title,
      description: item.description,
      prompt: shortPrompt(item.name, item.title),
    }));
}

/** The switches a component's demo offers, read from its STATES list. */
export function demoStates(name: string): string[] {
  const demo = readFileSync(join(process.cwd(), "..", "..", "packages", "registry", name, "demo.tsx"), "utf8");
  const list = demo.match(/STATES[^=]*=\s*\[([\s\S]*?)\]/)?.[1] ?? "";
  return [...list.matchAll(/"([^"]+)"/g)].map((match) => match[1]!);
}

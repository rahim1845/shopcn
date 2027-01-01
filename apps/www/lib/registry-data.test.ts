import { execSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { listItemNames, loadItem, searchItems } from "@/lib/registry-data";

// The data layer reads public/r — generate it if a fresh checkout hasn't.
beforeAll(() => {
  if (!existsSync(join(process.cwd(), "public", "r", "registry.json"))) {
    execSync("pnpm build:registry", { cwd: process.cwd(), stdio: "inherit" });
  }
});

describe("registry data layer", () => {
  it("lists all generated items", () => {
    const names = listItemNames();
    expect(names).toContain("variant-selector");
    expect(names).toContain("commerce-types");
    expect(names).toContain("theme-default");
    expect(names.length).toBeGreaterThanOrEqual(7);
  });

  it("loads an item with embedded context", () => {
    const item = loadItem("variant-selector");
    expect(item?.meta?.shopcn?.context?.purpose).toMatch(/purchasable combination/i);
    expect(item?.files[0]?.content).toContain("radiogroup");
  });

  it("search ranks relevant components", () => {
    const hits = searchItems("pick size color options");
    expect(hits[0]?.name).toBe("variant-selector");
    const cartHits = searchItems("cart");
    expect(cartHits.map((h) => h.name)).toContain("cart-drawer");
  });

  it("search handles no matches and empty queries", () => {
    expect(searchItems("zebra rocketship")).toEqual([]);
    expect(searchItems("   ")).toEqual([]);
  });
});

describe("security: hostile name inputs", () => {
  const hostile = [
    "../registry",
    "..\\..\\package",
    "variant-selector/../../secrets",
    "/etc/passwd",
    "CON",
    "registry",
    "a".repeat(65),
    "name with spaces",
    "<script>",
    "",
  ];
  for (const name of hostile) {
    it(`rejects ${JSON.stringify(name)}`, () => {
      expect(loadItem(name)).toBeNull();
    });
  }

  it("still accepts valid slugs", () => {
    expect(loadItem("price")?.name).toBe("price");
  });
});

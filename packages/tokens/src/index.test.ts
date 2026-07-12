import { describe, expect, it } from "vitest";
import { TOKENS_PACKAGE_SCAFFOLD } from "./index";

describe("@shopcn/tokens scaffold", () => {
  it("package wiring works (imports resolve, vitest runs)", () => {
    expect(TOKENS_PACKAGE_SCAFFOLD).toBe(true);
  });
});

import { describe, expect, it } from "vitest";
import { TYPES_PACKAGE_SCAFFOLD } from "./index";

describe("@shopcn/types scaffold", () => {
  it("package wiring works (imports resolve, vitest runs)", () => {
    expect(TYPES_PACKAGE_SCAFFOLD).toBe(true);
  });
});

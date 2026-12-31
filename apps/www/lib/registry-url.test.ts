import { describe, expect, it } from "vitest";
import { resolveRegistryUrl } from "./registry-url";

describe("resolveRegistryUrl", () => {
  it("falls back to localhost outside a deployment", () => {
    expect(resolveRegistryUrl({})).toBe("http://localhost:3000");
  });

  it("prefers an explicit REGISTRY_URL over deployment env", () => {
    expect(
      resolveRegistryUrl({
        REGISTRY_URL: "https://shopcn.dev",
        VERCEL_ENV: "production",
        VERCEL_PROJECT_PRODUCTION_URL: "www.vercel.app",
      })
    ).toBe("https://shopcn.dev");
  });

  it("strips trailing slashes so /r/ URLs never double up", () => {
    expect(resolveRegistryUrl({ REGISTRY_URL: "https://shopcn.dev/" })).toBe(
      "https://shopcn.dev"
    );
  });

  it("keeps an explicit http scheme (tunnels, local hosts)", () => {
    expect(resolveRegistryUrl({ REGISTRY_URL: "http://127.0.0.1:4000" })).toBe(
      "http://127.0.0.1:4000"
    );
  });

  it("uses the stable production domain on production builds", () => {
    expect(
      resolveRegistryUrl({
        VERCEL_ENV: "production",
        VERCEL_PROJECT_PRODUCTION_URL: "shopcn.vercel.app",
        VERCEL_URL: "shopcn-abc123.vercel.app",
      })
    ).toBe("https://shopcn.vercel.app");
  });

  it("uses the deployment's own URL on preview builds", () => {
    expect(
      resolveRegistryUrl({
        VERCEL_ENV: "preview",
        VERCEL_PROJECT_PRODUCTION_URL: "shopcn.vercel.app",
        VERCEL_URL: "shopcn-abc123.vercel.app",
      })
    ).toBe("https://shopcn-abc123.vercel.app");
  });

  it("falls back to the production domain when VERCEL_URL is absent", () => {
    expect(
      resolveRegistryUrl({
        VERCEL_ENV: "production",
        VERCEL_PROJECT_PRODUCTION_URL: "shopcn.vercel.app",
      })
    ).toBe("https://shopcn.vercel.app");
  });
});

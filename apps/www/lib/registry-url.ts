/**
 * The public base URL every registry artifact points at.
 *
 * Registry item JSON is generated at build time and consumed by CLIs and
 * agents on *other* machines, so the URLs baked into it (`registryDependencies`,
 * `homepage`) and shown in install snippets must be absolute and reachable.
 * A localhost default that leaks into a deploy makes `npx shadcn add` fail for
 * everyone, so the URL is derived from the deployment when not set explicitly.
 *
 * Resolution order:
 * 1. `REGISTRY_URL` — explicit override (custom domain, local tunnel, CI).
 * 2. Vercel production build → the project's stable production domain.
 * 3. Any other Vercel build (preview/branch) → that deployment's own URL, so a
 *    preview installs the components it is actually showing.
 * 4. `http://localhost:3000` — local dev.
 */

const LOCAL_URL = "http://localhost:3000";

function normalize(url: string): string {
  const trimmed = url.trim().replace(/\/+$/, "");
  return /^https?:\/\//.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export function resolveRegistryUrl(
  env: Record<string, string | undefined> = process.env
): string {
  if (env.REGISTRY_URL) return normalize(env.REGISTRY_URL);

  const vercelUrl =
    env.VERCEL_ENV === "production"
      ? (env.VERCEL_PROJECT_PRODUCTION_URL ?? env.VERCEL_URL)
      : (env.VERCEL_URL ?? env.VERCEL_PROJECT_PRODUCTION_URL);

  return vercelUrl ? normalize(vercelUrl) : LOCAL_URL;
}

/** Base URL for this process — safe to inline into generated JSON and pages. */
export const REGISTRY_URL = resolveRegistryUrl();

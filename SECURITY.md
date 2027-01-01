# Security

## Reporting

shopcn is a pre-release open-source project. Report vulnerabilities privately
to the maintainer (Rahim) rather than opening a public issue.

## Posture (what the codebase enforces)

- **Registry + MCP endpoints are read-only** over build-time-generated JSON.
  Item names from clients are validated twice: a strict slug schema (zod) and
  a filesystem path-containment check (see `apps/www/lib/registry-data.ts`,
  with hostile-input tests).
- **brand.json is treated as untrusted input** everywhere: validated before
  generation, font stacks limited to plain names, closed quotes and `var()`, colors
  parsed — never interpolated raw into stylesheets.
- **Components never render arbitrary HTML** (`dangerouslySetInnerHTML` is
  not used; product descriptions render as text). External links use
  `rel="noopener noreferrer"`, and a carrier tracking link only renders for
  http(s) addresses.
- **Supply chain**: pnpm lockfile + build-script allowlist (only esbuild and
  sharp may run postinstall); `pnpm audit` runs in CI at high severity;
  security overrides are documented in `pnpm-workspace.yaml`.
- **CI** runs with `contents: read` only, with actions pinned to commits. No secrets exist in this repo;
  `.env*` is gitignored.
- **Payment components are UI-only by design** (brief §2) — no payment data
  ever touches this code.

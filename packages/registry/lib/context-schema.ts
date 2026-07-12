/**
 * context.json schema v0 (brief §4) — structural validator.
 *
 * Used by: the per-component test gate, the docs-page generator (apps/www),
 * and the MCP endpoint. A component whose context.json fails here is not
 * "done" by definition. Hand-rolled (no ajv) — the schema is small and the
 * error messages should speak our domain language.
 */

export interface ComponentContext {
  specVersion: string;
  name: string;
  purpose: string;
  whenToUse: string[];
  whenNotToUse: Array<{ situation: string; useInstead: string }>;
  anatomy: Array<{ part: string; role: string }>;
  states: Record<string, string>;
  behavior: string[];
  dataContract: { consumes: string[]; emits: string[] };
  patterns: Array<{ pattern: string; source: string }>;
  antiPatterns: string[];
  a11y: string[];
  pairsWith: string[];
}

const REQUIRED_STATES = ["default", "loading"];

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

const isStringArray = (v: unknown): v is string[] =>
  Array.isArray(v) && v.length > 0 && v.every((s) => typeof s === "string" && s.trim() !== "");

/** Returns a list of problems; empty array = valid. */
export function validateContext(input: unknown): string[] {
  const problems: string[] = [];
  if (!isRecord(input)) return ["context must be a JSON object"];

  if (input.specVersion !== "0.1") {
    problems.push(`specVersion must be "0.1"`);
  }
  if (typeof input.name !== "string" || !/^[a-z][a-z0-9-]*$/.test(input.name)) {
    problems.push("name must be kebab-case");
  }
  if (typeof input.purpose !== "string" || input.purpose.length < 20) {
    problems.push("purpose must be a meaningful sentence (≥20 chars)");
  }
  if (!isStringArray(input.whenToUse)) problems.push("whenToUse must be a non-empty string array");

  if (
    !Array.isArray(input.whenNotToUse) ||
    !input.whenNotToUse.every(
      (e) => isRecord(e) && typeof e.situation === "string" && typeof e.useInstead === "string"
    )
  ) {
    problems.push("whenNotToUse must be [{ situation, useInstead }]");
  }

  if (
    !Array.isArray(input.anatomy) ||
    input.anatomy.length === 0 ||
    !input.anatomy.every(
      (e) => isRecord(e) && typeof e.part === "string" && typeof e.role === "string"
    )
  ) {
    problems.push("anatomy must be a non-empty [{ part, role }]");
  }

  if (!isRecord(input.states) || Object.values(input.states).some((v) => typeof v !== "string")) {
    problems.push("states must be a string map");
  } else {
    for (const required of REQUIRED_STATES) {
      if (!(required in input.states)) problems.push(`states must include "${required}"`);
    }
  }

  if (!isStringArray(input.behavior)) problems.push("behavior must be a non-empty string array");

  // consumes/emits may legitimately be empty (e.g. product-badge consumes
  // no shared types) — they must only be arrays of strings.
  const isStringList = (v: unknown): v is string[] =>
    Array.isArray(v) && v.every((s) => typeof s === "string");
  if (
    !isRecord(input.dataContract) ||
    !isStringList(input.dataContract.consumes) ||
    !isStringList(input.dataContract.emits)
  ) {
    problems.push("dataContract must be { consumes: string[], emits: string[] }");
  }

  if (
    !Array.isArray(input.patterns) ||
    input.patterns.length === 0 ||
    !input.patterns.every(
      (e) =>
        isRecord(e) &&
        typeof e.pattern === "string" &&
        typeof e.source === "string" &&
        /^https:\/\//.test(e.source)
    )
  ) {
    problems.push("patterns must be non-empty [{ pattern, source: https URL }] — public sources only");
  }

  if (!isStringArray(input.antiPatterns) || input.antiPatterns.length < 3) {
    problems.push("antiPatterns needs at least 3 entries (research protocol §6)");
  }
  if (!isStringArray(input.a11y)) problems.push("a11y must be a non-empty string array");
  if (!Array.isArray(input.pairsWith) || !input.pairsWith.every((s) => typeof s === "string")) {
    problems.push("pairsWith must be a string array");
  }

  return problems;
}

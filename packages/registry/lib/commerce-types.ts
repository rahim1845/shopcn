/**
 * Registry-side alias for @shopcn/types.
 *
 * Components import from "@/lib/commerce-types" — in consumer projects this
 * file is installed as a registry:lib item (single-file build of
 * packages/types); inside this monorepo it simply re-exports the package so
 * there is exactly one source of truth.
 */
export type * from "@shopcn/types";

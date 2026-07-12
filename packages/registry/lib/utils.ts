/**
 * The standard shadcn `cn` helper. In consumer projects this file is NOT
 * installed — components import from "@/lib/utils", which shadcn init
 * already created. This copy exists so the registry's own tests and demos
 * resolve the same import.
 */
import { clsx } from "clsx";
import type { ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "With and without context",
  description: "Two agents built the same product section from the same data. Only one had the shopcn context files.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

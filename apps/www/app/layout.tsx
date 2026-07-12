import type { Metadata } from "next";
import "./theme.css";

export const metadata: Metadata = {
  title: "shopcn — the shadcn registry for stores",
  description:
    "Open-source, AI-native e-commerce design system built on shadcn/ui. AI agents build with it correctly; owners re-theme it without code.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}

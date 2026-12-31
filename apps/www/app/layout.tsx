import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./theme.css";
import "./site.css";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { REGISTRY_URL } from "@/lib/site";
import { DEFAULT_THEME, THEME_SCRIPT, ThemeSync } from "./site-theme";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

const DESCRIPTION =
  "Open-source commerce components built on shadcn/ui. AI agents build with them correctly, and store owners restyle them without code.";

export const metadata: Metadata = {
  metadataBase: new URL(REGISTRY_URL),
  title: { default: "shopcn: the shadcn registry for stores", template: "%s | shopcn" },
  description: DESCRIPTION,
  openGraph: { siteName: "shopcn", type: "website", description: DESCRIPTION },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable} data-accent={DEFAULT_THEME.accent} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      {/* Browser extensions inject attributes onto <body> (cz-shortcut-listen,
          data-*, etc.). Scope the suppression to <body> so those don't trip a
          dev hydration error, while real mismatches deeper in the tree still surface. */}
      <body suppressHydrationWarning className="min-h-screen bg-[var(--page)] font-sans text-foreground antialiased">
        <ThemeSync />
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}

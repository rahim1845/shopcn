import type { Metadata } from "next";
import "./theme.css";

export const metadata: Metadata = {
  title: "Field Supply — shopcn demo store",
  description:
    "Fictional store assembled entirely from shopcn registry components. Re-themeable from a single brand.json.",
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

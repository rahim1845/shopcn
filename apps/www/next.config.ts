import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  transpilePackages: ["@shopcn/registry", "@shopcn/tokens", "@shopcn/types"],
  // Registry JSON is consumed cross-origin by CLIs and agents; explicit
  // conservative headers (GET only, no sniffing).
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          // Scripts are left out on purpose: pages are static, so there is no
          // per-request nonce for the inline scripts Next.js and the theme need.
          {
            key: "Content-Security-Policy",
            value: "base-uri 'self'; object-src 'none'; form-action 'self'; frame-ancestors 'self'",
          },
        ],
      },
      {
        source: "/r/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Access-Control-Allow-Methods", value: "GET" },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
      {
        source: "/registry.json",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Access-Control-Allow-Methods", value: "GET" },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
    ];
  },
  // Component demos link to /products/..., which is the consumer's store.
  async redirects() {
    return [{ source: "/products/:path*", destination: "/demo/products", permanent: false }];
  },
  async rewrites() {
    return [{ source: "/registry.json", destination: "/r/registry.json" }];
  },
};

export default nextConfig;

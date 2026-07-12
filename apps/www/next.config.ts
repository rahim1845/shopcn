import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@shopcn/registry", "@shopcn/tokens", "@shopcn/types"],
  // Registry JSON is consumed cross-origin by CLIs and agents; explicit
  // conservative headers (GET only, no sniffing).
  async headers() {
    return [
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
  async rewrites() {
    return [{ source: "/registry.json", destination: "/r/registry.json" }];
  },
};

export default nextConfig;

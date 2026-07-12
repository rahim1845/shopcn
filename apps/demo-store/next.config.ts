import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@shopcn/registry", "@shopcn/tokens", "@shopcn/types"],
};

export default nextConfig;

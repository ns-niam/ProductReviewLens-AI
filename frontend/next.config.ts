import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;

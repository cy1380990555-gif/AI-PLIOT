import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "127.0.0.1",
    ".trae.cn",
    ".agent-sandbox-bj-c1-gw.trae.cn",
  ],
};

export default nextConfig;

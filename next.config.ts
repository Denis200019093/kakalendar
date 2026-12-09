import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    // Baked into each build; the app compares it with /api/version to spot new deploys.
    NEXT_PUBLIC_APP_VERSION: process.env.VERCEL_GIT_COMMIT_SHA ?? "dev",
  },
};

export default nextConfig;

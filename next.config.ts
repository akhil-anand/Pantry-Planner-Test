import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  ...(process.env.PAGES_BASE_PATH !== undefined && {
    output: "export" as const,
    basePath: process.env.PAGES_BASE_PATH,
    trailingSlash: true,
    images: { unoptimized: true },
  }),
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: false,
  partialPrefetching: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

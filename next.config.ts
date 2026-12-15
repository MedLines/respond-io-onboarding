import type { NextConfig } from "next";

// GitHub Pages serves the site under /respond-io-onboarding. CI sets NEXT_PUBLIC_BASE_PATH to that path.
// Locally it is empty, so the app runs at the root of http://localhost:3100.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  assetPrefix: basePath || undefined,
  trailingSlash: true,
  images: { unoptimized: true },
  // AGENTS.md is written by hand. Stop `next dev` from adding its own blocks to it.
  agentRules: false,
  experimental: { agentUpgrade: false },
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

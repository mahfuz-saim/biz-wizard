import type { NextConfig } from "next";

// Static export only: no server, no API routes, no image optimisation server.
// Set NEXT_PUBLIC_BASE_PATH (e.g. "/bizwizard") when deploying to a GitHub Pages
// project site; leave it empty for Vercel or a custom domain.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: basePath || undefined,
  images: { unoptimized: true },
  // cacheComponents / partialPrefetching are not supported with output: "export".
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

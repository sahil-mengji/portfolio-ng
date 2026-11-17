import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // MDX source viewers read local source files at build time and on the server.
  outputFileTracingIncludes: {
    "/blogs/*": [
      "./registry/**/*.{ts,tsx}",
      "./components/**/*.{ts,tsx}",
      "./lib/**/*.ts",
      "./hooks/**/*.ts",
      "./content/blog/*.mdx",
    ],
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "assets.chanhdai.com" }],
  },
}

export default nextConfig

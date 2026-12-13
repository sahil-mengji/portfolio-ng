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
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "assets.chanhdai.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "picsum.photos" },
    ],
  },
}

export default nextConfig

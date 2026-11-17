import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import sitemap from "vite-plugin-sitemap";

export default defineConfig({
  plugins: [
    react(),
    sitemap({
      hostname: "https://sahilmengji.netlify.app",
      routes: [
        "/",
        "/about",
        "/portfolio",
        "/resume",
        "/contact",
        "/designs",
        "/experiments",
      ],
      generateRobotsTxt: true,
    }),
  ],
  build: {
    rollupOptions: {
      // Disable tree-shaking to prevent the Rollup error
      treeshake: false,
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});

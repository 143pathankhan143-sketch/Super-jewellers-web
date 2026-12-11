import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";

export default defineConfig({
  root: "app",
  base: "/Super-jewellers-web/",
  plugins: [react(), tailwindcss()],
  server: { host: "0.0.0.0", allowedHosts: [".e2b.app", "localhost"] },
  preview: { host: "0.0.0.0", allowedHosts: [".e2b.app", "localhost"] },
  build: {
    outDir: "../dist",
    emptyOutDir: true,
  },
  resolve: { alias: { "@": resolve(import.meta.dirname, "app/src") } },
});

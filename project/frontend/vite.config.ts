import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
 
  // Allow both VITE_ and CLOUDINARY_ env prefixes so the frontend can reuse
  // backend-style Cloudinary variables when present.
  envPrefix: ["VITE_", "CLOUDINARY_"],
 

  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },

  build: {
    target: "es2018",
    outDir: "dist",
    assetsDir: "assets",
    emptyOutDir: true,
  },

  server: {
    port: 5173,
    strictPort: true,
    open: false,
  },

  optimizeDeps: {},
});

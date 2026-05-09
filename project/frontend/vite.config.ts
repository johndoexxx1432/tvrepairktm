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
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          if (id.includes("react-icons")) return "icons";
          if (id.includes("@heroicons")) return "heroicons";
          if (id.includes("leaflet")) return "leaflet";
          if (
            id.includes("react") ||
            id.includes("react-dom") ||
            id.includes("react-router-dom") ||
            id.includes("@remix-run/router")
          ) {
            return "react-vendor";
          }
          return "vendor";
        },
      },
    },
  },

  server: {
    port: 5173,
    strictPort: true,
    open: false,
  },

  optimizeDeps: {},
});

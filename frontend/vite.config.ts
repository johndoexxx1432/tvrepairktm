import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
 plugins: [
  react({
    jsxRuntime: "classic",   // ⬅⬅⬅ This forces old JSX transform
  }),
],


  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },

  build: {
    target: "es2018",
    sourcemap: false,
    outDir: "dist",
    assetsDir: "assets",
    emptyOutDir: true,

    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react", "react-dom"],
        },
      },
    },
  },

  server: {
    port: 5173,
    strictPort: true,
    open: false,
  },

  // VERY IMPORTANT: disable dev transforms in production
 optimizeDeps: {
  exclude: [],
},

});


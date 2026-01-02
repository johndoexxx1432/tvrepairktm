import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import environment from 'vite-plugin-environment';

export default defineConfig({
  plugins: [
    react(),
    environment({
      VITE_API_KEY: 'AIzaSyCcsDiPPITGHq5KJnN0vAy14ewjCuufKTU',
      GEMINI_API_KEY: 'AIzaSyD-eF3jS590C_q-7Utv9wJ7cWbzLhoD8cY',
    }),
    VitePWA({
      registerType: 'autoUpdate',
      devOptions: { enabled: true },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,jpg,svg}'],
      },
    }),
  ],
  css: {
    postcss: './postcss.config.js',
    modules: false,
    devSourcemap: true,
  },
  build: {
    minify: 'terser',
    terserOptions: {
      mangle: false,
    },
    chunkSizeWarningLimit: 1000,
  },
  server: {
    port: 5173,
    strictPort: true,
    host: '0.0.0.0',
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
});

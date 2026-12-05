import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" = path relatif, jadi build tetap jalan di GitHub Pages
// (https://<user>.github.io/FinansSmart/) walaupun nama repo berubah.
export default defineConfig({
  plugins: [react()],
  base: "./",
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react", "react-dom"],
          charts: ["recharts"],
        },
      },
    },
    chunkSizeWarningLimit: 600,
  },
});

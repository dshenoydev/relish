import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Keep the tiny clipboard/export helpers in their own chunk. Otherwise Rollup folds them into the 2.8 MB atlas
        // data chunk, and every light page that can copy text (the mini-articles) downloads the whole atlas.
        manualChunks(id) {
          const p = id.replace(/\\/g, '/');
          if (p.endsWith('/src/lib/clip.js') || p.endsWith('/src/story/exportCore.js')) return 'export-core';
          if (p.includes('/src/atlas/data/') || p.endsWith('/src/atlas/data.js')) return 'atlas-data';
        },
      },
    },
  },
})

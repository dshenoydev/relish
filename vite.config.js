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
          // the plan builder's own data (recipes, foods, prices): /plate loads this without the whole atlas
          if (p.endsWith('/src/atlas/planner/plannerData.js') || /\/src\/atlas\/data\/(planner|recipes-[^/]*|foods|annotations|household|shorts|cost|groceries)\.json$/.test(p)) return 'planner-data';
          if (p.includes('/src/atlas/data/') || p.endsWith('/src/atlas/data.js')) return 'atlas-data';
        },
      },
    },
  },
})

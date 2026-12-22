import { resolve } from 'node:path'
import { defineConfig } from 'vite'

// Bundles the screening engine (src/engine) into one plain JavaScript file for a
// Node.js backend: `npm run build:engine` -> dist-engine/screening-engine.js
export default defineConfig({
  build: {
    outDir: 'dist-engine',
    emptyOutDir: true,
    target: 'node20',
    minify: false,
    lib: {
      entry: resolve(import.meta.dirname, 'src/engine/index.ts'),
      formats: ['es'],
      fileName: () => 'screening-engine.js',
    },
  },
})

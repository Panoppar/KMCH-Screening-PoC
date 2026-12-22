import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Two separate apps from one code base:
//   /        patient app, opened from the hospital LINE (index.html)
//   /admin/  staff app: red flag report, dashboard, export (admin/index.html)
// Both are built into dist/ and can be deployed to different paths or hosts
// (see docs/HANDOFF.md).
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        patient: resolve(import.meta.dirname, 'index.html'),
        admin: resolve(import.meta.dirname, 'admin/index.html'),
      },
    },
  },
  server: {
    // Lets a tunnel URL (ngrok, localtunnel) through Vite's host check when testing
    // inside LINE from a phone. Development server only.
    allowedHosts: true,
  },
})

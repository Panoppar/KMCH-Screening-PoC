import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Patient app only (opened from the hospital LINE). The staff admin app and
// its own backend/database have been split out of this repo entirely.
export default defineConfig({
  plugins: [react()],
  server: {
    // Lets a tunnel URL (ngrok, localtunnel) through Vite's host check when testing
    // inside LINE from a phone. Development server only.
    allowedHosts: true,
  },
})

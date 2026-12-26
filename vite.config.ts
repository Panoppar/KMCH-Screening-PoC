import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Patient app only (opened from the hospital LINE). The staff admin app and
// its own backend/database have been split out of this repo entirely.
export default defineConfig({
  // Lets the build be served from a subpath (e.g. a reverse proxy routing
  // /screening/* here) without every asset/router path hardcoding "/".
  // VITE_BASE_PATH must end in "/" when set; see App.tsx's matching
  // BrowserRouter basename and .env.example.
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react()],
  server: {
    // Lets a tunnel URL (ngrok, localtunnel) through Vite's host check when testing
    // inside LINE from a phone. Development server only.
    allowedHosts: true,
  },
})

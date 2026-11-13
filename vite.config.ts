import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Temporary: lets the localtunnel/ngrok public URL through Vite's host check
    // for quick remote testing. Safe to revert once testing is done.
    allowedHosts: true,
  },
})

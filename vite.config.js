import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// The sandboxed preview has no origin of its own, so it may only load Three.js as a module
// when the server allows every origin. vercel.json does the same for the live site.
const headers = { 'Access-Control-Allow-Origin': '*' }

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { headers },
  preview: { headers },
})

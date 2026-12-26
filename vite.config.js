import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { courses, flatLessons } from './src/data/index.js'

// Publishes /tracks.json, which the certificate function reads to know which
// lessons a track has.
const trackList = {
  name: 'track-list',
  generateBundle() {
    const tracks = courses.map(c => ({ id: c.id, name: c.name, lessons: flatLessons(c).map(l => l.id) }))
    this.emitFile({ type: 'asset', fileName: 'tracks.json', source: JSON.stringify(tracks) })
  },
}

// The sandboxed preview has no origin of its own, so it may only load Three.js as a module
// when the server allows every origin. vercel.json does the same for the live site.
const headers = { 'Access-Control-Allow-Origin': '*' }

export default defineConfig({
  plugins: [react(), tailwindcss(), trackList],
  server: { headers },
  preview: { headers },
})

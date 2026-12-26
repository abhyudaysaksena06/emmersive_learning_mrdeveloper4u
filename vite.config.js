import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { courses, flatLessons } from './src/data/outline.js'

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

// The list of courses goes into every page, so it is worked out here and shipped without the lessons.
const courseOutline = {
  name: 'course-outline',
  apply: 'build',
  load(id) {
    if (id.endsWith('/src/data/outlineData.js')) return `export default ${JSON.stringify(courses)}`
  },
}

export default defineConfig({
  plugins: [react(), tailwindcss(), trackList, courseOutline],
  server: { headers },
  preview: { headers },
})

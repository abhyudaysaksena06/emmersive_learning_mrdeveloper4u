import { cpSync } from 'node:fs'
import { defineConfig } from 'vite'

const OUT = 'public/sandbox'

// Tailwind and Three.js already come as files a browser can load, so they are only copied.
// Serving everything ourselves keeps the playground working when a CDN is down or blocked.
const copyLibraries = {
  name: 'copy-libraries',
  closeBundle() {
    cpSync('node_modules/@tailwindcss/browser/dist/index.global.js', `${OUT}/tailwind.js`)
    for (const file of ['three.module.js', 'three.core.js']) cpSync(`node_modules/three/build/${file}`, `${OUT}/three/${file}`)
    cpSync('node_modules/three/examples/jsm', `${OUT}/three/addons`, {
      recursive: true,
      filter: (path) => !/jsm[\\/](libs|inspector|tsl)$/.test(path),
    })
  },
}

// Bundles the React runtime for the exercise sandbox into one classic script, because the
// sandboxed iframe cannot load modules from the site. It uses React's development build on
// purpose: learners need its warnings, and Strict Mode only runs effects twice there.
export default defineConfig({
  mode: 'development',
  publicDir: false,
  plugins: [copyLibraries],
  define: { 'process.env.NODE_ENV': '"development"' },
  build: {
    outDir: OUT,
    minify: true,
    lib: { entry: 'src/playground/react/runtime.jsx', name: 'SandboxReact', formats: ['iife'], fileName: () => 'react.js' },
  },
})

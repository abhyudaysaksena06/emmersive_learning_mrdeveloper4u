import { defineConfig } from 'vite'

// Bundles the React runtime for the exercise sandbox into one classic script, because the
// sandboxed iframe cannot load modules from the site. It uses React's development build on
// purpose: learners need its warnings, and Strict Mode only runs effects twice there.
export default defineConfig({
  mode: 'development',
  publicDir: false,
  define: { 'process.env.NODE_ENV': '"development"' },
  build: {
    outDir: 'public/sandbox',
    minify: true,
    lib: { entry: 'src/playground/react/runtime.jsx', name: 'SandboxReact', formats: ['iife'], fileName: () => 'react.js' },
  },
})

// Saves the learner's work: a page as one HTML file that opens in any browser, a React app as a
// zip with a Vite project that runs on their computer.
import { reactProject } from './reactProject.js'
import { zip } from './zip.js'

// The libraries of a page come from a CDN, because the file no longer lives on this site.
const LIBRARIES = {
  tailwind: '<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>\n',
  module: '<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.185.1/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.185.1/examples/jsm/"}}</script>\n',
}

export function pageOf(files, mode = 'plain', name) {
  const css = files['styles.css']?.trim() ? `<style>\n${files['styles.css']}</style>\n` : ''
  const js = files['main.js']?.trim() ? `<script${mode === 'module' ? ' type="module"' : ''}>\n${files['main.js'].replace(/<\/(script)/gi, '<\\/$1')}</script>\n` : ''
  const title = name.replace(/[<&]/g, '')
  return `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${title}</title>\n${LIBRARIES[mode] ?? ''}${css}</head>\n<body>\n${files['index.html'] ?? ''}${js}</body>\n</html>\n`
}

export const fileName = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'my-project'

function save(content, type, name) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  Object.assign(document.createElement('a'), { href: url, download: name }).click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export const downloadPage = (files, mode, name) => save(pageOf(files, mode, name), 'text/html', `${fileName(name)}.html`)

export function downloadReact(files, name) {
  const folder = fileName(name)
  save(zip(Object.fromEntries(Object.entries(reactProject(files, name, folder)).map(([path, text]) => [`${folder}/${path}`, text]))), 'application/zip', `${folder}.zip`)
}

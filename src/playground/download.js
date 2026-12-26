// Saves the learner's page as one HTML file that opens in any browser.
// The libraries come from a CDN there, because the file no longer lives on this site.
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

export function downloadPage(files, mode, name) {
  const url = URL.createObjectURL(new Blob([pageOf(files, mode, name)], { type: 'text/html' }))
  const link = Object.assign(document.createElement('a'), { href: url, download: `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'my-project'}.html` })
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

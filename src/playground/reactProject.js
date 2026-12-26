// Turns the files of a React task into a Vite project that runs on the learner's computer.
// The editor here is more forgiving than Vite, so this also settles the differences: imports
// find a file by its name alone here, and .js files may contain JSX.
import { Parser } from 'acorn'

// npm test compares these with the versions the site itself uses.
export const VERSIONS = {
  react: '^19.2.7', 'react-dom': '^19.2.7', 'react-router': '^8.5.5', '@tanstack/react-query': '^5.108.10', zustand: '^5.1.1',
  vite: '^8.1.1', '@vitejs/plugin-react': '^6.0.3',
  '@testing-library/react': '^16.3.3', '@testing-library/dom': '^10.4.2', '@testing-library/user-event': '^14.6.15',
}
// only needed by projects with tests; the site does not use these itself
const TEST_VERSIONS = { vitest: '^5.1.2', jsdom: '^31.3.0', '@testing-library/jest-dom': '^8.0.0' }

const SCRIPT = /\.[jt]sx?$/
const bare = (path) => path.split('/').pop().replace(SCRIPT, '')
const IMPORT = /(\bfrom\s*|\bimport\s*\(?\s*)(['"])([^'"\n]+)\2/g

function isPlainScript(code) {
  try { Parser.parse(code, { ecmaVersion: 'latest', sourceType: 'module' }); return true } catch { return false }
}

export function reactProject(files, title, folder) {
  const names = Object.keys(files)
  const newName = (name) => (name.endsWith('.js') && !isPlainScript(files[name]) && !(`${name}x` in files) ? `${name}x` : name)
  const src = {}
  const packages = new Set(['react', 'react-dom'])

  for (const name of names.filter(n => n !== 'index.html')) {
    src[newName(name)] = !SCRIPT.test(name) ? files[name] : files[name].replace(IMPORT, (all, before, quote, path) => {
      if (!path.startsWith('.')) {
        packages.add(path.split('/').slice(0, path.startsWith('@') ? 2 : 1).join('/'))
        return all
      }
      const target = names.find(n => n === path.split('/').pop()) ?? names.find(n => SCRIPT.test(n) && bare(n) === bare(path))
      return target ? `${before}${quote}./${newName(target)}${quote}` : all
    })
  }
  src['styles.css'] ??= ''

  const entry = 'app.tsx' in files ? 'app.tsx' : 'app.jsx'
  const code = files[entry] ?? ''
  const tests = Object.keys(src).filter(n => SCRIPT.test(n) && /from\s*['"]vitest['"]/.test(src[n]))
  // older saved code uses React without importing it
  const needsGlobal = Object.values(src).some(c => /\bReact\./.test(c) && !/import\s+(\*\s+as\s+)?React\b/.test(c))
  if (needsGlobal) src['globals.js'] = `import * as React from 'react'\nimport * as ReactDOM from 'react-dom/client'\n\nObject.assign(window, { React, ReactDOM })\n`

  const first = `${needsGlobal ? `import './globals.js'\n` : ''}import './styles.css'\n`
  src['main.jsx'] = /\bcreateRoot\s*\(/.test(code)
    ? `${first}import './${entry}'\n`
    : `${first}import { StrictMode } from 'react'\nimport { createRoot } from 'react-dom/client'\nimport App from './${entry}'\n\ncreateRoot(document.getElementById('root')).render(\n  <StrictMode>\n    <App />\n  </StrictMode>,\n)\n`

  if (packages.has('@testing-library/react')) packages.add('@testing-library/dom')
  const versions = (list) => Object.fromEntries(list.sort().map(p => [p, VERSIONS[p] ?? TEST_VERSIONS[p] ?? 'latest']))
  const forTests = (p) => p === 'vitest' || p.startsWith('@testing-library/')
  const body = files['index.html'] ?? ''

  return {
    'package.json': `${JSON.stringify({
      name: folder, private: true, version: '0.0.0', type: 'module',
      scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview', ...(tests.length && { test: 'vitest run' }) },
      dependencies: versions([...packages].filter(p => !forTests(p))),
      devDependencies: versions(['vite', '@vitejs/plugin-react', ...[...packages].filter(forTests), ...(tests.length ? ['jsdom'] : [])]),
    }, null, 2)}\n`,
    'vite.config.js': `import { defineConfig } from 'vite'\nimport react from '@vitejs/plugin-react'\n\nexport default defineConfig({\n  plugins: [react()],\n${tests.length ? `  test: { environment: 'jsdom', globals: true, include: ${JSON.stringify(tests.map(t => `src/${t}`))} },\n` : ''}})\n`,
    'index.html': `<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1">\n    <title>${title.replace(/[<&]/g, '')}</title>\n  </head>\n  <body>\n${body.trim() ? `${body.trim()}\n` : ''}${/\bid=["']?root\b/.test(body) ? '' : '    <div id="root"></div>\n'}    <script type="module" src="/src/main.jsx"></script>\n  </body>\n</html>\n`,
    '.gitignore': 'node_modules\ndist\n',
    'README.md': `# ${title}\n\nMade in the Immersive Learning playground.\n\nYou need [Node.js](https://nodejs.org). Open a terminal in this folder and run:\n\n    npm install\n    npm run dev\n\nThen open the address it shows. Your code is in \`src\`, and the page follows when you save.\n\`npm run build\` makes the version that you can put online, in \`dist\`.\n${tests.length ? '`npm test` runs your tests.\n' : ''}`,
    ...Object.fromEntries(Object.entries(src).map(([name, text]) => [`src/${name}`, text])),
  }
}

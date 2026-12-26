import hljs from 'highlight.js/lib/core'
import bash from 'highlight.js/lib/languages/bash'
import css from 'highlight.js/lib/languages/css'
import javascript from 'highlight.js/lib/languages/javascript'
import json from 'highlight.js/lib/languages/json'
import typescript from 'highlight.js/lib/languages/typescript'
import xml from 'highlight.js/lib/languages/xml'
import yaml from 'highlight.js/lib/languages/yaml'

// each brings its own short names, such as js, jsx, ts, html and yml
Object.entries({ bash, css, javascript, json, typescript, xml, yaml })
  .forEach(([name, language]) => hljs.registerLanguage(name, language))

// Colored HTML for a piece of code, or null when the language is not one we know.
// highlight.js escapes the code itself, so the result is safe to insert.
export const highlight = (code, lang) =>
  hljs.getLanguage(lang) ? hljs.highlight(code, { language: lang, ignoreIllegals: true }).value : null

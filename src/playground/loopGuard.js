// Stops learner code that never ends. An endless loop in the preview would
// freeze the whole tab, because the iframe shares its thread with the page.
//
// guardCode() adds a __guard("file line N") call to every loop and function.
// The sandbox defines __guard (see sandbox.js): it throws once the code has run
// for too long without giving control back to the browser.
import { Parser } from 'acorn'
import jsx from 'acorn-jsx'

const JsxParser = Parser.extend(jsx())
const LOOPS = new Set(['WhileStatement', 'DoWhileStatement', 'ForStatement', 'ForInStatement', 'ForOfStatement'])
const FUNCTIONS = new Set(['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression'])

export function guardCode(code, { file, module = false, lineOffset = 0 }) {
  let ast
  try {
    ast = JsxParser.parse(code, { ecmaVersion: 'latest', sourceType: module ? 'module' : 'script', locations: true })
  } catch {
    return code // a syntax error: leave it alone so the browser reports it
  }

  const inserts = []
  const insert = (pos, text) => inserts.push({ pos, text })

  const visit = (node) => {
    const isLoop = LOOPS.has(node.type)
    let closing = null
    if (isLoop || FUNCTIONS.has(node.type)) {
      const { body } = node
      const call = `__guard(${JSON.stringify(`${file} line ${node.loc.start.line + lineOffset}`)})`
      if (body.type === 'BlockStatement') {
        // directives such as "use strict" must stay first
        const directive = body.body.filter(s => s.directive).at(-1)
        insert(directive ? directive.end : body.start + 1, `;${call};`)
      } else if (isLoop) {
        insert(body.start, `{${call};`)
        closing = '}'
      } else {
        insert(body.start, `(${call},(`)
        closing = '))'
      }
    }
    for (const value of Object.values(node)) {
      for (const child of Array.isArray(value) ? value : [value]) {
        if (typeof child?.type === 'string') visit(child)
      }
    }
    // pushed after the children, so inner wrappers close before outer ones
    if (closing) insert(node.body.end, closing)
  }
  visit(ast)

  let out = ''
  let last = 0
  for (const { pos, text } of inserts.sort((a, b) => a.pos - b.pos)) {
    out += code.slice(last, pos) + text
    last = pos
  }
  return out + code.slice(last)
}

// Same protection for <script> tags typed straight into the HTML file.
export function guardHtml(html, file) {
  return html.replace(/(<script\b([^>]*)>)([\s\S]*?)(<\/script>)/gi, (all, open, attrs, code, close, offset) => {
    const type = attrs.match(/\btype\s*=\s*["']?([^"'\s>]+)/i)?.[1] ?? ''
    const isJs = ['', 'module', 'text/javascript', 'text/babel'].includes(type)
    if (!isJs || /\bsrc\s*=/i.test(attrs)) return all
    const lineOffset = html.slice(0, offset + open.length).split('\n').length - 1
    return open + guardCode(code, { file, module: type === 'module', lineOffset }) + close
  })
}

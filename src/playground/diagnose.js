// Finds mistakes in the learner's files before they run, and says what is wrong in plain
// words. Browsers repair broken HTML and skip broken CSS without a word, so without this
// a beginner only sees that nothing happened.
//
// diagnose(files) → [{ file, line, message }]
import { Parser } from 'acorn'
import jsx from 'acorn-jsx'

const JsxParser = Parser.extend(jsx())

const VOID = new Set('area base br col embed hr img input link meta source track wbr'.split(' '))
// tags that HTML lets you leave open
const MAY_STAY_OPEN = new Set('html head body p li dt dd option optgroup tr td th thead tbody tfoot colgroup rt rp'.split(' '))

const lineAt = (text, index) => text.slice(0, index).split('\n').length
// keeps the line breaks, so that line numbers stay right
const blank = (text) => text.replace(/[^\n]/g, ' ')

function diagnoseHtml(source) {
  const found = []
  const say = (index, message) => found.push({ line: lineAt(source, index), message })

  const comment = source.search(/<!--(?![\s\S]*?-->)/)
  if (comment >= 0) return [{ line: lineAt(source, comment), message: 'This comment never ends, so everything after it is hidden. Close it with -->.' }]

  const html = source
    .replace(/<!--[\s\S]*?-->/g, blank)
    .replace(/(<(script|style|textarea)\b[^>]*>)([\s\S]*?)(<\/\2\s*>)/gi, (_, open, tag, inside, close) => open + blank(inside) + close)

  const open = []
  const tag = /<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^'"<>])*)(>?)/g
  for (let m; (m = tag.exec(html));) {
    const [, slash, rawName, attributes, end] = m
    const name = rawName.toLowerCase()
    if (!end) {
      const quote = html[tag.lastIndex]
      say(m.index, quote === '"' || quote === "'"
        ? `A quote is never closed inside this <${slash}${name}> tag. Every ${quote} needs a second one.`
        : `The <${slash}${name} tag is missing its closing >.`)
      break // everything after this is guesswork
    }
    if (slash) {
      const at = open.findLastIndex(o => o.name === name)
      if (at < 0) {
        say(m.index, VOID.has(name)
          ? `<${name}> has no closing tag. Remove </${name}>.`
          : `</${name}> closes a <${name}> that was never opened.`)
        continue
      }
      for (const left of open.splice(at).slice(1)) {
        if (!MAY_STAY_OPEN.has(left.name)) say(left.index, `This <${left.name}> is not closed before </${name}>. Add </${left.name}>.`)
      }
    } else if (!VOID.has(name) && !/\/\s*$/.test(attributes)) {
      open.push({ name, index: m.index })
    }
  }
  if (!found.length) {
    for (const left of open) {
      if (!MAY_STAY_OPEN.has(left.name)) say(left.index, `This <${left.name}> is never closed. Add </${left.name}> after its content.`)
    }
  }
  return found
}

function diagnoseCss(source) {
  const comment = source.search(/\/\*(?![\s\S]*?\*\/)/)
  if (comment >= 0) return [{ line: lineAt(source, comment), message: 'This comment never ends, so every rule after it is ignored. Close it with */.' }]
  const css = source.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/"[^"\n]*"|'[^'\n]*'|url\([^)\n]*\)/g, (s) => 'x'.repeat(s.length))

  const found = []
  const open = []
  let start = 0 // where the piece being read begins
  const say = (index, message) => found.push({ line: lineAt(source, index), message })
  const declaration = (end) => {
    const text = css.slice(start, end)
    const at = start + text.search(/\S/)
    if (!text.trim() || text.trim().startsWith('@')) return
    const colons = text.match(/[\w-]+\s*:(?!:)/g) ?? []
    if (!colons.length) say(at, `"${source.slice(at, end).trim()}" is missing a colon. A setting looks like color: red;`)
    else if (/\n/.test(text.trim()) && colons.length > 1) say(at, 'This setting is missing its semicolon at the end, so the next line is ignored too.')
    else {
      const [property, value] = [text.slice(0, text.indexOf(':')).trim(), source.slice(start + text.indexOf(':') + 1, end).trim()]
      if (globalThis.CSS?.supports && !property.startsWith('--') && !value.includes('var(')) {
        const plain = value.replace(/\s*!important$/, '')
        if (!CSS.supports(property, 'inherit')) say(at, `There is no CSS property called "${property}". Check the spelling.`)
        else if (plain && !CSS.supports(property, plain)) say(at, `"${plain}" does not work for ${property}. Check the spelling and the unit.`)
      }
    }
  }
  for (let i = 0; i < css.length; i++) {
    if (css[i] === '{') {
      const selector = css.slice(start, i)
      if (open.length && /[\w-]+\s*:\s*[^;{]+\n/.test(selector) && !/^\s*[&@.#:[]/.test(selector)) {
        say(start + selector.search(/\S/), 'The rule above is missing its closing }, or this setting is missing its semicolon.')
      }
      open.push(i)
      start = i + 1
    } else if (css[i] === '}') {
      declaration(i)
      if (!open.length) say(i, 'There is an extra } here that closes nothing.')
      open.pop()
      start = i + 1
    } else if (css[i] === ';') {
      if (open.length) declaration(i)
      start = i + 1
    }
  }
  if (open.length) say(open.at(-1), 'This { is never closed. Add } at the end of the rule.')
  return found
}

function diagnoseJs(source, module) {
  try {
    JsxParser.parse(source, { ecmaVersion: 'latest', sourceType: module ? 'module' : 'script' })
    return []
  } catch (err) {
    if (!err.loc) return []
    let line = err.loc.line
    // The parser reports the place where it gave up. For a missing piece at the end, name the last line with code.
    const lines = source.split('\n')
    while (line > 1 && !lines[line - 1]?.trim()) line--
    return [{ line, message: explainSyntax(err.message.replace(/ \(\d+:\d+\)$/, ''), source, err.pos) }]
  }
}

function explainSyntax(message, source, pos) {
  const next = source[pos]
  const count = (c) => source.split(c).length
  const missing = [['{', '}'], ['(', ')'], ['[', ']']].find(([a, b]) => count(a) > count(b))
  if (pos >= source.trimEnd().length) return missing ? `The code ends too early. A ${missing[0]} is never closed: add ${missing[1]}.` : 'The code ends too early. Something is not finished.'
  if (message.startsWith('Unterminated string')) return 'This text is missing its closing quote.'
  if (message.startsWith('Unterminated template')) return 'This text starts with a backtick (`) that is never closed.'
  if (message.startsWith('Unterminated regular')) return 'JavaScript reads the / here as the start of a pattern. Did you mean to close a tag or write a comment (//)?'
  if (/^Identifier '(.+)' has already been declared/.test(message)) return `${message.match(/'(.+)'/)[1]} is declared twice. Remove one, or leave out let or const when you only want to change it.`
  if (message.startsWith('Adjacent JSX')) return 'A component can only return one outer element. Wrap these in a <div> or <>…</>.'
  if (message.startsWith('Expected corresponding JSX')) return `${message.replace('Expected corresponding JSX closing tag for', 'Expected the closing tag for')}. Check that every tag is closed in the right order.`
  if (message.includes("'import' and 'export'")) return 'import and export do not work in this file.'
  if (message.startsWith('Cannot use keyword \'await\'') || /^\s*await\b/.test(source.slice(pos))) return 'await only works inside an async function. Add async before the function.'
  if (message === 'Unexpected token' && '})]'.includes(next)) return `This ${next} was not expected. There may be one too many, or something before it is missing or not finished.`
  if (message === 'Unexpected token' && next) return `"${source.slice(pos).match(/^(\w+|.)/)[0]}" was not expected here. Look just before it for a missing comma, bracket or operator.`
  return `${message}.`
}

export function diagnose(files, mode = 'plain') {
  return Object.entries(files).flatMap(([file, source]) => {
    const found =
      file.endsWith('.html') ? diagnoseHtml(source) :
      file.endsWith('.css') ? diagnoseCss(source) :
      /\.jsx?$/.test(file) ? diagnoseJs(source, mode !== 'plain') : []
    return found.map(f => ({ file, ...f }))
  })
}

// What an error from running code means. Returns null when there is nothing to add.
const MEANINGS = [
  [/(?:Assignment to constant variable|invalid assignment to const)/, () => 'A const can\'t be given a new value. Use let if it has to change.'],
  [/(?:Cannot access '(.+)' before initialization|can't access lexical declaration '(.+)')/, (m) => `${m[1] ?? m[2]} is used above the line that creates it. Move the use below it.`],
  [/(?:(\S+) is not defined|Can't find variable: (\S+))/, (m) => `The name ${m[1] ?? m[2]} doesn't exist here. Check the spelling, that you created it first, and that text is in quotes.`],
  [/Cannot (?:read|set) properties of null/, () => 'The thing before the dot is null, which means nothing was found. If it comes from querySelector, check that the selector matches your HTML.'],
  [/Cannot (?:read|set) properties of undefined/, () => 'The thing before the dot is undefined, so it has no value. Log it on the line above to see where it goes missing.'],
  [/(\S+) is not a function/, (m) => `${m[1]} is not a function, so it can't be called with (). Log it to see what it is, and check the spelling.`],
  [/(\S+) is not iterable/, (m) => `${m[1]} can't be looped over or spread. Is it really an array?`],
  [/Maximum call stack|too much recursion/, () => 'A function keeps calling itself and never stops. It needs a case where it returns without calling itself again.'],
  [/Unexpected token .* (?:in|is not valid) JSON|JSON\.parse/, () => 'This text is not valid JSON. JSON needs double quotes around names and text, and no comma after the last item.'],
  [/Too many re-renders/, () => 'The state changes while the component is drawing, so it draws forever. Change it inside a click handler or an effect. onClick={() => …} needs the arrow.'],
  [/Objects are not valid as a React child/, () => 'React can\'t show a whole object. Show one of its fields, or use map for a list.'],
  [/unique "key" prop/, () => 'Give each item in the list its own key, such as key={item.id}.'],
]

export function meaningOf(text) {
  for (const [pattern, explain] of MEANINGS) {
    const m = text.match(pattern)
    if (m) return explain(m)
  }
  return null
}

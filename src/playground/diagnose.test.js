import { test } from 'node:test'
import assert from 'node:assert/strict'
import { diagnose, meaningOf } from './diagnose.js'

const one = (file, code, mode) => {
  const found = diagnose({ [file]: code }, mode)
  assert.equal(found.length, 1, `${JSON.stringify(code)} gave ${JSON.stringify(found)}`)
  return found[0]
}
const fine = (file, code, mode) => assert.deepEqual(diagnose({ [file]: code }, mode), [])

test('names the HTML tag that was left open, and its line', () => {
  assert.match(one('index.html', '<h1>Hi</h1>\n<ul>\n  <li>a</li>\n').message, /<ul> is never closed/)
  assert.equal(one('index.html', '<h1>Hi</h1>\n<ul>\n  <li>a</li>\n').line, 2)
  assert.match(one('index.html', '<div>\n<b>bold\n</div>').message, /<b> is not closed before <\/div>/)
  assert.match(one('index.html', '<p>x</h2>').message, /never opened/)
  assert.match(one('index.html', '<a href="x>link</a>').message, /quote/)
  assert.match(one('index.html', '<h1>Hi</h1').message, /missing its closing >/)
  assert.match(one('index.html', '<p>a</p>\n<!-- note\n<p>b</p>').message, /comment never ends/)
})

test('accepts HTML that is allowed to look unfinished', () => {
  fine('index.html', '<ul><li>a<li>b</ul><p>one<p>two<br><img src="a.png" alt="1 > 0"><input disabled />')
  fine('index.html', '<script>if (1 < 2) document.write("<b>")</script><!-- <ul> --><style>a > b { }</style>')
  fine('index.html', '<svg viewBox="0 0 1 1"><path d="M0 0"/></svg>')
})

test('finds the CSS slips that browsers skip in silence', () => {
  assert.deepEqual(one('styles.css', 'h1 {\n  color: red\n  padding: 4px;\n}'), { file: 'styles.css', line: 2, message: one('styles.css', 'h1 {\n  color: red\n  padding: 4px;\n}').message })
  assert.match(one('styles.css', 'h1 { color red; }').message, /colon/)
  assert.match(one('styles.css', 'h1 { color: red;').message, /never closed/)
  assert.match(one('styles.css', 'h1 { color: red; } }').message, /extra }/)
  fine('styles.css', '@media (min-width: 600px) { .a:hover, .b::before { content: "{;"; color: red } }\n.c { &:hover { color: blue; } background: url(data:image/png;base64,x) }')
  fine('styles.css', '.grid {\n  grid-template-areas:\n    "a b"\n    "c d";\n}\n@keyframes x { from { opacity: 0 } 50% { opacity: 1 } }')
})

test('explains JavaScript syntax errors', () => {
  assert.match(one('main.js', 'function a() {\n  return 1;\n').message, /\{ is never closed/)
  assert.match(one('main.js', 'const a = "hi;\n').message, /closing quote/)
  assert.match(one('main.js', 'let a = 1;\nlet a = 2;').message, /declared twice/)
  assert.equal(one('main.js', 'let a = 1;\nlet a = 2;').line, 2)
  assert.match(one('app.jsx', 'const A = () => <p>a</p><p>b</p>', 'react').message, /one outer element/)
  fine('app.jsx', 'import { useState } from "react"\nexport default function App() { return <p>{1}</p> }', 'react')
})

test('explains common runtime errors', () => {
  assert.match(meaningOf("Uncaught TypeError: Cannot read properties of null (reading 'x')"), /selector/)
  assert.match(meaningOf('ReferenceError: total is not defined'), /The name total/)
  assert.equal(meaningOf('Something unusual'), null)
})

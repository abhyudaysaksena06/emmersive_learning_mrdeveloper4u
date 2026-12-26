import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { crc32 } from 'node:zlib'
import { reactProject, VERSIONS } from './reactProject.js'
import { zip } from './zip.js'

const project = (files) => reactProject(files, 'My app', 'my-app')

test('a downloaded React project uses the same versions as this site', () => {
  const { dependencies, devDependencies } = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url)))
  const own = { ...dependencies, ...devDependencies }
  for (const [name, version] of Object.entries(VERSIONS)) assert.equal(version, own[name], name)
})

test('imports lead to files that exist, and JSX gets an extension that Vite reads as JSX', () => {
  const made = project({
    'app.jsx': `import { useState } from "react";\nimport Card from "./components/Card";\nimport { price } from './price'\nimport { create } from "zustand";\nexport default function App() { return <Card /> }\n`,
    'Card.js': 'export default () => <p>Hi</p>\n', 'price.js': 'export const price = 1\n',
  })
  assert.match(made['src/app.jsx'], /from "\.\/Card\.jsx"/)
  assert.match(made['src/app.jsx'], /from '\.\/price\.js'/)
  assert.ok('src/Card.jsx' in made && 'src/price.js' in made && !('src/Card.js' in made))
  assert.deepEqual(Object.keys(JSON.parse(made['package.json']).dependencies), ['react', 'react-dom', 'zustand'])
})

test('code that mounts itself is not mounted twice', () => {
  assert.doesNotMatch(project({ 'app.jsx': 'createRoot(document.getElementById("root")).render(<p>Hi</p>)' })['src/main.jsx'], /createRoot/)
  assert.match(project({ 'app.jsx': 'export default () => <p>Hi</p>' })['src/main.jsx'], /createRoot/)
})

test('a zip holds each file with its real size, checksum and place', () => {
  const bytes = Buffer.from(zip({ 'a/hello.txt': 'Hello', 'a/é.txt': '€' }))
  const end = bytes.length - 22
  assert.equal(bytes.readUInt32LE(end), 0x06054b50)
  assert.equal(bytes.readUInt16LE(end + 10), 2)
  let at = bytes.readUInt32LE(end + 16)
  for (const [name, text] of [['a/hello.txt', 'Hello'], ['a/é.txt', '€']]) {
    const length = bytes.readUInt16LE(at + 28), start = bytes.readUInt32LE(at + 42)
    assert.equal(bytes.toString('utf8', at + 46, at + 46 + length), name)
    assert.equal(bytes.readUInt32LE(at + 16), crc32(text))
    const from = start + 30 + length
    assert.equal(bytes.toString('utf8', from, from + bytes.readUInt32LE(at + 24)), text)
    at += 46 + length
  }
})

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { search } from '../site/search.js'

const terms = JSON.parse(readFileSync(new URL('../site/terms.json', import.meta.url), 'utf8'))
const names = terms.map(t => t.term)

test('every term has a meaning that ends with a full stop', () => {
  for (const { term, meaning } of terms) assert.match(meaning, /\S.*\.$/, term)
})

test('the terms are in alphabetical order, and none appears twice', () => {
  assert.deepEqual(names, [...new Set(names)].sort((a, b) => a.localeCompare(b)))
})

test('search looks at names and meanings, and ignores capitals', () => {
  assert.deepEqual(search(terms, 'SNAPSHOT').map(t => t.term), ['commit'])
  assert.equal(search(terms, '  ').length, terms.length)
  assert.equal(search(terms, 'banana').length, 0)
})

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { courses, flatLessons } from '../index.js'
import { glossary, resources, searchResources } from './index.js'

const lessonKeys = new Set(courses.flatMap(c => flatLessons(c).map(l => `${c.id}/${l.id}`)))
const unique = (list, what) => assert.equal(new Set(list).size, list.length, `${what} has a duplicate`)

test('every track has complete resources that link to lessons that exist', () => {
  for (const { id } of courses) {
    const r = resources[id]
    assert.ok(r, `${id} has no resources`)
    unique(r.fixes.map(f => f.see), `${id} fixes`)
    unique(r.links.map(l => l.url), `${id} links`)
    for (const group of r.cheats) unique(group.rows.map(row => row[0]), `${id}: ${group.title}`)
    for (const f of r.fixes) assert.ok(f.see && f.why && f.fix, `${id}: ${f.see}`)
    for (const l of r.links) assert.ok(l.kind && l.title && l.note, `${id}: ${l.url}`)
    for (const p of r.projects) assert.ok(p.level && p.brief && p.must.length > 2 && p.stretch, `${id}: ${p.title}`)
    for (const lesson of Object.keys(r.lessons)) {
      assert.ok(lessonKeys.has(`${id}/${lesson}`), `${id}/${lesson} does not exist`)
    }
    const urls = [...r.links, ...r.fixes.filter(f => f.url)].map(x => x.url)
      .concat(Object.values(r.lessons).flat().map(([, url]) => url))
    for (const url of urls) assert.equal(new URL(url).protocol, 'https:', url)
  }
})

test('the glossary is in order and links to lessons that exist', () => {
  const words = glossary.map(([word]) => word)
  unique(words, 'glossary')
  assert.deepEqual(words, words.toSorted((a, b) => a.localeCompare(b, 'en')))
  for (const [word, meaning, lesson] of glossary) {
    assert.ok(meaning, word)
    assert.ok(lesson === null || lessonKeys.has(lesson), `${word} links to ${lesson}, which does not exist`)
  }
})

test('search finds real errors that contain the learner\'s own names', () => {
  for (const [pasted, track, start] of [
    ["Uncaught TypeError: Cannot read properties of null (reading 'classList') at main.js:12:8", 'javascript', 'TypeError: Cannot read properties of null'],
    ["Uncaught TypeError: Cannot read properties of undefined (reading 'title')", 'javascript', 'TypeError: Cannot read properties of undefined'],
    ['Uncaught ReferenceError: basketCount is not defined', 'javascript', 'ReferenceError'],
    ['TypeError: products.map is not a function', 'javascript', 'TypeError: list.map'],
    ['fatal: The current branch new-menu has no upstream branch.', 'git', 'fatal: The current branch'],
    ['CONFLICT (content): Merge conflict in src/App.jsx', 'git', 'CONFLICT'],
    ['Warning: Each child in a list should have a unique "key" prop. Check the render method of `Menu`.', 'react', 'Each child'],
  ]) {
    const [first] = searchResources(pasted)
    assert.ok(first, `nothing found for ${pasted}`)
    assert.equal(first.track, track, pasted)
    assert.ok(first.item.see.startsWith(start), `${pasted} found ${first.item.see}`)
  }
  assert.deepEqual(searchResources('how do I bake a chocolate cake'), [])
})

test('search finds an error message, needs every word and ignores blanks', () => {
  assert.equal(searchResources('Cannot read properties of null')[0].track, 'javascript')
  assert.ok(searchResources('git stash').every(entry => entry.track === 'git' || entry.text.includes('git')))
  assert.deepEqual(searchResources('stash flexbox'), [])
  assert.deepEqual(searchResources('  '), [])
})

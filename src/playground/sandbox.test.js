import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildSrcDoc } from './sandbox.js'

test("tags for the learner's own files load nothing, and other files still do", () => {
  const doc = buildSrcDoc({
    files: { 'index.html': '<link rel="stylesheet" href="styles.css"><link rel="stylesheet" href="https://a.test/styles.css"><script defer src="./main.js"></script>' },
    tests: [], runId: '1',
  })
  assert.match(doc, /<link disabled rel="stylesheet" href="styles\.css">/)
  assert.match(doc, /<link rel="stylesheet" href="https:\/\/a\.test\/styles\.css">/)
  assert.match(doc, /<script nomodule defer src="\.\/main\.js">/)
})

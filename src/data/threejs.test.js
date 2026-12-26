import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import * as THREE from 'three'
import * as WEBGPU from 'three/webgpu'
import { courseMap, flatLessons } from './index.js'

const lessons = flatLessons(courseMap.threejs)
const example = (path) => new URL(`../../examples/product-viewer/${path}`, import.meta.url)
const codeOf = ({ blocks, exercise }) => [...blocks.map(b => b.code), exercise.starter, exercise.solution].filter(Boolean)

test('the final project shows the same code as the tested example app', () => {
  const project = lessons.filter(l => l.id.startsWith('project-'))
  assert.equal(project.length, 5)
  for (const { id, blocks, exercise } of project) {
    for (const b of blocks.filter(b => b.file)) {
      assert.ok(readFileSync(example(b.file), 'utf8').includes(b.code), `${id}: ${b.file} differs from the example`)
    }
    // the solution lists whole files, each under a "// ──── path ────" line
    for (const part of exercise.solution.split(/^\/\/ ──── /m).slice(1)) {
      const [path, code] = part.split(/ ────\n([^]*)/)
      assert.ok(existsSync(example(path)), `${id}: ${path} is not in the example`)
      assert.ok(readFileSync(example(path), 'utf8').includes(code.trimEnd()), `${id}: ${path} differs from the example`)
    }
  }
})

test('lessons only use parts of Three.js that exist and are not deprecated', () => {
  for (const lesson of lessons) for (const code of codeOf(lesson)) {
    const lib = code.includes("'three/webgpu'") ? WEBGPU : THREE
    for (const [, name] of code.matchAll(/\bTHREE\.([A-Za-z]\w*)/g)) {
      assert.ok(name in lib, `${lesson.id}: THREE.${name} does not exist`)
      assert.notEqual(name, 'Clock', `${lesson.id}: THREE.Clock is deprecated`)
    }
    for (const [, path] of code.matchAll(/'three\/addons\/([^']+)'/g)) {
      assert.ok(existsSync(new URL(`../../node_modules/three/examples/jsm/${path}`, import.meta.url)), `${lesson.id}: ${path} does not exist`)
    }
  }
})

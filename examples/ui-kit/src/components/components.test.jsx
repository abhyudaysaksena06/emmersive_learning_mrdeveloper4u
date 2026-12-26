import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { cn } from '../lib/cn'
import { Button } from './Button'
import { Field } from './Field'

const classesOf = (element) =>
  renderToStaticMarkup(element)
    .match(/class="([^"]*)"/)[1]
    .split(' ')

test('cn drops falsy values and lets the last conflicting class win', () => {
  expect(cn('p-2', false, 'p-4')).toBe('p-4')
  expect(cn('text-muted', undefined, 'text-danger')).toBe('text-danger')
})

test('cn knows our own radius names', () => {
  expect(cn('rounded-control', 'rounded-full')).toBe('rounded-full')
})

test('a button is primary and medium unless told otherwise', () => {
  const classes = classesOf(<Button>Save</Button>)
  expect(classes).toContain('bg-accent')
  expect(classes).toContain('h-10')
})

test('className on a button overrides its own classes', () => {
  const classes = classesOf(<Button className="rounded-full px-8">Save</Button>)
  expect(classes).toContain('px-8')
  expect(classes).not.toContain('px-4')
  expect(classes).not.toContain('rounded-control')
})

test('a button does not submit forms by accident', () => {
  expect(renderToStaticMarkup(<Button>Save</Button>)).toContain('type="button"')
})

test('a field links its error to the input', () => {
  const html = renderToStaticMarkup(<Field label="Email" error="Enter an email address." />)
  const id = html.match(/aria-describedby="([^"]+)"/)[1]
  expect(html).toContain(`<p id="${id}"`)
  expect(html).toContain('aria-invalid="true"')
})

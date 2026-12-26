import { expect, test } from 'vitest'
import { DEFAULT_CHOICE, describe as inWords, formatPrice, priceOf, readChoice, writeChoice } from './options.js'

test('a choice survives the trip through the address', () => {
  const choice = { shade: 'sun', finish: 'brass', on: true }
  expect(readChoice(writeChoice(choice))).toEqual(choice)
})

test('unknown or missing options fall back to the default', () => {
  expect(readChoice('')).toEqual(DEFAULT_CHOICE)
  expect(readChoice('?shade=plaid&finish=toString&on=maybe')).toEqual(DEFAULT_CHOICE)
})

test('extras are added to the price', () => {
  expect(priceOf({ shade: 'coral', finish: 'black' })).toBe(8900)
  expect(priceOf({ shade: 'sun', finish: 'brass' })).toBe(11400)
  expect(formatPrice(11400)).toBe('€114.00')
})

test('the lamp can be described in words', () => {
  expect(inWords({ shade: 'ink', finish: 'brass', on: true })).toBe('Desk lamp in ink and brass, switched on')
})

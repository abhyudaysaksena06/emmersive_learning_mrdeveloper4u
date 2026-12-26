// What can be ordered and what it costs. No page and no 3D in here, so it is easy to test.
export const BASE_PRICE = 8900 // in cents

export const SHADES = {
  coral: { name: 'Coral', color: '#e4572e', price: 0 },
  sage: { name: 'Sage', color: '#7a9e7e', price: 0 },
  ink: { name: 'Ink', color: '#27364f', price: 0 },
  sun: { name: 'Sun', color: '#f2b134', price: 500 },
}

export const FINISHES = {
  black: { name: 'Black', color: '#23252b', roughness: 0.35, price: 0 },
  brass: { name: 'Brass', color: '#c9a04e', roughness: 0.22, price: 2000 },
}

export const DEFAULT_CHOICE = { shade: 'coral', finish: 'black', on: false }

// The address can hold anything, so only accept options that exist.
export function readChoice(search) {
  const params = new URLSearchParams(search)
  const pick = (key, options) => Object.hasOwn(options, params.get(key)) ? params.get(key) : DEFAULT_CHOICE[key]
  return { shade: pick('shade', SHADES), finish: pick('finish', FINISHES), on: params.get('on') === '1' }
}

export function writeChoice({ shade, finish, on }) {
  return '?' + new URLSearchParams({ shade, finish, on: on ? '1' : '0' })
}

export function priceOf({ shade, finish }) {
  return BASE_PRICE + SHADES[shade].price + FINISHES[finish].price
}

export const formatPrice = (cents) =>
  new Intl.NumberFormat('en', { style: 'currency', currency: 'EUR' }).format(cents / 100)

export function describe({ shade, finish, on }) {
  const colour = SHADES[shade].name.toLowerCase()
  const metal = FINISHES[finish].name.toLowerCase()
  return `Desk lamp in ${colour} and ${metal}, switched ${on ? 'on' : 'off'}`
}

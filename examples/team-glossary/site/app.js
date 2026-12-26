import { search } from './search.js'

const list = document.querySelector('#terms')
const box = document.querySelector('#query')
const count = document.querySelector('#count')

function show(terms) {
  list.replaceChildren(...terms.flatMap(({ term, meaning }) => {
    const name = document.createElement('dt')
    const text = document.createElement('dd')
    name.textContent = term
    text.textContent = meaning
    return [name, text]
  }))
  count.textContent = terms.length ? `${terms.length} terms` : 'No term matches your search.'
}

try {
  const response = await fetch('terms.json')
  if (!response.ok) throw new Error(`Server answered ${response.status}`)
  const terms = await response.json()
  show(terms)
  box.addEventListener('input', () => show(search(terms, box.value)))
} catch (error) {
  console.error(error)
  count.textContent = 'The glossary could not be loaded. Please reload the page.'
}

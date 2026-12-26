import WebGL from 'three/addons/capabilities/WebGL.js'
import { describe, FINISHES, formatPrice, priceOf, readChoice, SHADES, writeChoice } from './options.js'
import { createViewer } from './viewer.js'
import { loadLamp } from './lamp.js'

const $ = (selector) => document.querySelector(selector)
const form = $('#options')
const status = $('#status')
const retry = $('#retry')

let choice = readChoice(location.search)
let viewer = null
let lamp = null

// ── the form ──
function addRadios(fieldset, name, options) {
  for (const [value, option] of Object.entries(options)) {
    const label = document.createElement('label')
    const input = Object.assign(document.createElement('input'), { type: 'radio', name, value })
    const dot = document.createElement('span')
    dot.className = 'dot'
    dot.style.background = option.color
    label.append(input, dot, option.price ? `${option.name} (+${formatPrice(option.price)})` : option.name)
    fieldset.append(label)
  }
}
addRadios($('#shades'), 'shade', SHADES)
addRadios($('#finishes'), 'finish', FINISHES)
form.elements.shade.value = choice.shade
form.elements.finish.value = choice.finish
form.elements.on.checked = choice.on

form.addEventListener('submit', (event) => event.preventDefault())
form.addEventListener('change', () => {
  const { shade, finish, on } = form.elements
  choice = { shade: shade.value, finish: finish.value, on: on.checked }
  history.replaceState(null, '', writeChoice(choice))
  show()
})

// One place that brings the page and the lamp in line with the choice.
function show() {
  $('#price').textContent = formatPrice(priceOf(choice))
  if (!lamp) return
  lamp.show(choice)
  viewer.describe(describe(choice))
  viewer.requestRender()
}

// ── the 3D part ──
async function start() {
  retry.hidden = true
  status.textContent = 'Loading the 3D lamp…'
  try {
    viewer ??= createViewer($('#viewer'))
    lamp = await loadLamp('/models/lamp.glb', (part) => {
      status.textContent = `Loading the 3D lamp… ${Math.round(part * 100)}%`
    })
  } catch (error) {
    console.error(error)
    status.textContent = 'The 3D lamp could not be loaded. You can still choose your colours.'
    retry.hidden = false
    return
  }
  viewer.add(lamp)
  $('#poster').hidden = true
  $('#viewer').append(viewer.canvas)
  $('#tools').hidden = false
  status.textContent = ''
  show()

  viewer.canvas.addEventListener('webglcontextlost', () => { status.textContent = 'The 3D view has paused. One moment…' })
  viewer.canvas.addEventListener('webglcontextrestored', () => {
    status.textContent = ''
    viewer.requestRender()
  })
}

$('#tools').addEventListener('click', ({ target }) => {
  if (target.dataset.turn) viewer.turn(Number(target.dataset.turn))
  if (target.dataset.zoom) viewer.zoom(Number(target.dataset.zoom))
})
retry.addEventListener('click', start)

show()
if (WebGL.isWebGL2Available()) start()
else status.textContent = 'Your browser cannot show 3D, so this is a photo of the lamp.'

export const file = 'styles.css'
export const starter = '/* Write your CSS here */\n'

// Test expression: every CSS rule in the preview, including those inside @media, @layer
// and nested rules. For things that computed styles can't show, such as hover.
export const rules = `(function all(list) { return [...list].flatMap(r => [r, ...(r.cssRules ? all(r.cssRules) : [])]) })([...document.styleSheets].flatMap(s => [...s.cssRules]))`

// Test expression: the contrast ratio of two colour expressions. A canvas turns any colour
// format into red, green and blue.
export const contrast = (one, two) => `(() => {
  const light = color => {
    const c = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d')
    c.fillStyle = color
    c.fillRect(0, 0, 1, 1)
    const [r, g, b] = [...c.getImageData(0, 0, 1, 1).data].map(v => v / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const [dark, bright] = [light(${one}), light(${two})].sort((x, y) => x - y)
  return (bright + 0.05) / (dark + 0.05)
})()`

let group = 0
// HTML for a demo: radio buttons that switch the declarations of `selector`. Needs no JavaScript,
// because :has() sees which one is chosen. The first option starts chosen.
export const pick = (label, selector, options) => {
  const id = `pick${group++}-`
  return `<style>${options.map((o, i) => `${selector === ':root' ? ':root' : 'body'}:has(#${id}${i}:checked)${selector === ':root' ? '' : ` ${selector}`}{${o}}`).join('')}</style>
<fieldset style="border:0;padding:0;margin:0 0 12px;font-size:14px"><legend style="padding:0;font-weight:600">${label}</legend>${options.map((o, i) => `<label style="display:inline-block;margin:4px 14px 0 0"><input type="radio" name="${id}" id="${id}${i}"${i ? '' : ' checked'}> <code>${o}</code></label>`).join(' ')}</fieldset>`
}

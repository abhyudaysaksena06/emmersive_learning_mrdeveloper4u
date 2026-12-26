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

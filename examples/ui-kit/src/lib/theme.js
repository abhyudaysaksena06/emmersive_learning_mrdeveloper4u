export const getTheme = () => document.documentElement.dataset.theme

export function setTheme(theme) {
  document.documentElement.dataset.theme = theme
  try {
    localStorage.setItem('theme', theme)
  } catch {
    // storage is blocked: the choice lasts until the page closes
  }
}

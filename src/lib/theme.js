// Light or evening colors. index.html applies the saved choice before the first paint.
// The key is browser-only: account sync leaves it alone.
import { useState } from 'react'

export function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark')
  const toggle = () => {
    const theme = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('theme', theme) } catch { /* the choice lasts until the page closes */ }
    setDark(!dark)
  }
  return [dark, toggle]
}

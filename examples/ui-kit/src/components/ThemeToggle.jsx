import { useState } from 'react'
import { getTheme, setTheme } from '../lib/theme'
import { Switch } from './Switch'

export function ThemeToggle() {
  const [theme, setCurrent] = useState(getTheme)

  const change = (dark) => {
    const next = dark ? 'dark' : 'light'
    setTheme(next)
    setCurrent(next)
  }

  return <Switch label="Dark theme" checked={theme === 'dark'} onChange={change} />
}

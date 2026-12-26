import { useEffect, useState } from 'react'
import { loadProgress } from './progress.js'

export const SITE_TITLE = 'Immersive Learning — become a web developer'

// The name of this page in the browser tab, history and bookmarks.
export function usePageTitle(title) {
  useEffect(() => { document.title = title ? `${title} · Immersive Learning` : SITE_TITLE }, [title])
}

// The learner's progress, kept up to date when it changes here or arrives from their account.
export function useProgress() {
  const [progress, setProgress] = useState(loadProgress)
  useEffect(() => {
    const refresh = () => setProgress(loadProgress())
    window.addEventListener('progress-change', refresh)
    return () => window.removeEventListener('progress-change', refresh)
  }, [])
  return progress
}

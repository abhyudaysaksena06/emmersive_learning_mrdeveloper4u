import { useEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'

export function Layout() {
  const { pathname } = useLocation()
  const shown = useRef(pathname)

  // After a change of page, a screen reader and the Tab key continue from the new heading.
  useEffect(() => {
    if (shown.current === pathname) return
    shown.current = pathname
    document.querySelector('h1')?.focus()
  }, [pathname])

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header>
        <strong>Team dashboard</strong>
        <nav aria-label="Main">
          <NavLink to="/" end>Overview</NavLink>
          <NavLink to="/tasks">Tasks</NavLink>
        </nav>
      </header>
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
    </>
  )
}

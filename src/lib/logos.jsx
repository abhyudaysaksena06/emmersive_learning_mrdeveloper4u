import { siGit, siHtml5, siCss, siJavascript, siReact, siVite, siTailwindcss, siThreedotjs } from 'simple-icons'

/* Official brand marks (simple-icons, MIT). Three.js ships black, so it
   takes the text color of the theme. Colors are nudged to sit on cream. */
export const TRACK_LOGOS = {
  git: [{ icon: siGit, color: '#F05133' }],
  html: [{ icon: siHtml5, color: '#E34F26' }],
  css: [{ icon: siCss, color: 'var(--color-logo-css)' }],
  javascript: [{ icon: siJavascript, color: '#E0B400' }],
  react: [{ icon: siReact, color: '#149ECA' }, { icon: siVite, color: '#B44BFF' }],
  tailwind: [{ icon: siTailwindcss, color: '#0EA5E9' }],
  threejs: [{ icon: siThreedotjs, color: 'var(--color-paper)' }],
}

/* A single official brand glyph. */
export function BrandLogo({ icon, color, size = 20, glow = false }) {
  return (
    <svg
      viewBox="0 0 24 24"
      role="img"
      aria-label={icon.title}
      style={{ width: size, height: size, filter: glow ? `drop-shadow(0 0 42px color-mix(in srgb, ${color} 40%, transparent))` : 'none' }}
    >
      <path d={icon.path} fill={color} />
    </svg>
  )
}

/* Inline logo(s) for a course by id — used in sidebars, headers, chips.
   Falls back to null when a track has no mark. */
export function TrackLogo({ id, size = 20, className = '' }) {
  const logos = TRACK_LOGOS[id]
  if (!logos) return null
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      {logos.map(({ icon, color }) => (
        <BrandLogo key={icon.title} icon={icon} color={color} size={size} />
      ))}
    </span>
  )
}

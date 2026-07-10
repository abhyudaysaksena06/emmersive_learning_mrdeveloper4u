/* Bold hero title. The liquid-ink effect lives in InkHeroOverlay, which
   covers the whole hero and re-draws this title (terracotta, ink-masked)
   perfectly aligned on top — data-ink-title is its alignment anchor. */

export function TitleText({ fill }) {
  return (
    <g fontFamily="'Kaisei Decol', serif" fontWeight="700" fill={fill}>
      <text x="0" y="200" fontSize="200" textLength="1190" lengthAdjust="spacingAndGlyphs">IMMERSIVE</text>
      <text x="0" y="440" fontSize="200" textLength="1190" lengthAdjust="spacingAndGlyphs">LEARNING</text>
    </g>
  )
}

export default function InkTitle() {
  return (
    <div className="relative mt-8 w-full">
      <h1 className="sr-only">Immersive Learning</h1>
      <svg data-ink-title viewBox="0 0 1200 470" className="w-full select-none" aria-hidden="true">
        <TitleText fill="var(--color-paper)" />
      </svg>
    </div>
  )
}

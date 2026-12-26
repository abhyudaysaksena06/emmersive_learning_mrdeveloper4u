import { Reveal } from '../components/fx.jsx'
import { policies } from '../data/policies.js'

export default function PolicyPage({ id }) {
  const { eyebrow, title, updated, intro, sections } = policies[id]
  return (
    <div className="mx-auto max-w-4xl px-6 py-14">
      <Reveal>
        <p className="font-mono text-sm text-js">// {eyebrow}</p>
        <h1 className="mt-3 font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-7xl">{title}</h1>
      </Reveal>
      <p className="mt-7 max-w-2xl text-lg leading-relaxed">{intro}</p>
      <p className="mt-3 text-sm">Last changed on {updated}.</p>
      {sections.map(([heading, ...parts]) => (
        <section key={heading} className="mt-10 max-w-2xl">
          <h2 className="font-display text-2xl font-bold">{heading}</h2>
          {parts.map((part, i) => Array.isArray(part)
            ? <ul key={i} className="mt-3 list-disc space-y-2 pl-5 leading-relaxed">{part.map(item => <li key={item}>{item}</li>)}</ul>
            : <p key={i} className="mt-3 break-words leading-relaxed">{part}</p>)}
        </section>
      ))}
    </div>
  )
}

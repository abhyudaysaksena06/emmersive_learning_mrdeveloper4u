import CodeBlock from '../components/CodeBlock.jsx'
import { Reveal } from '../components/fx.jsx'
import { usePageTitle } from '../lib/usePage.js'

const principles = [
  ['🧠', 'Understand first, generate second', 'Never paste AI code you can\'t explain line-by-line. If you can\'t explain it, ask the AI to explain it — that conversation IS the lesson.'],
  ['🔍', 'AI as tutor, not autopilot', 'The best prompt while learning is not "write this for me" — it\'s "I wrote this; review it like a senior developer and explain what I got wrong."'],
  ['🧪', 'Verify everything', 'AI confidently makes mistakes. Run the code, read the docs it cites, test edge cases. Treat output as a smart draft, never a source of truth.'],
  ['📏', 'Small steps beat big asks', 'One function, one bug, one concept per prompt. Huge "build my whole app" prompts produce code you don\'t understand and can\'t maintain.'],
]

const workflow = [
  {
    stage: 'Learning a concept',
    prompt: `I'm a beginner learning JavaScript closures.
Explain them with a real-world analogy, then show me
the simplest possible code example, then give me one
exercise to try WITHOUT showing the answer yet.`,
    why: 'Forces the AI into tutor mode: analogy → example → practice. You stay the one doing the thinking.',
  },
  {
    stage: 'Stuck on a bug',
    prompt: `Here's my code and the error: [paste both].
Don't fix it for me yet. First: what is this error
actually saying? What are the 3 most likely causes?
Which lines should I look at?`,
    why: 'You learn to debug — the single most valuable dev skill — instead of learning to copy-paste.',
  },
  {
    stage: 'Code review',
    prompt: `Review this component like a strict senior dev:
readability, naming, accessibility, performance,
and anything unidiomatic for React. Rate each issue
by severity and explain the "why" of every point.`,
    why: 'Free senior-level feedback loops on everything you build. Do this weekly and watch your code level up.',
  },
  {
    stage: 'Building for real',
    prompt: `I'm building a recipe app in React + Tailwind.
Before any code: propose the component tree,
what state lives where, and the data shape.
Then we'll implement it one component at a time.`,
    why: 'Plan-first prompting: architecture decisions stay visible and debatable instead of buried in generated code.',
  },
]

const tools = [
  ['Claude / ChatGPT / Gemini', 'Conversational tutor, rubber duck, code reviewer, doc summarizer.'],
  ['Claude Code / Cursor / Copilot', 'In-editor agents & autocomplete. Enormous speedup — after you know the fundamentals.'],
  ['v0 / Bolt / Lovable', 'UI generators. Great for inspiration and scaffolds; read what they output.'],
  ['AI in DevTools', 'Chrome DevTools can explain errors with AI directly in the console.'],
]

export default function AIPage() {
  usePageTitle('AI × Development')
  return (
    <div className="mx-auto max-w-4xl px-6 py-14">
      <Reveal>
        <p className="font-mono text-sm text-ai">// bonus track</p>
        <h1 className="mt-3 font-display text-[clamp(2.4rem,13vw,3rem)] font-bold leading-[1.02] tracking-tight sm:text-7xl">
          AI × Development:<br />
          learn faster <em className="text-stroke not-italic">without</em><br />
          learning <span className="italic text-ai">less.</span>
        </h1>
      </Reveal>
      <Reveal delay={150}>
        <p className="mt-7 max-w-2xl text-lg leading-relaxed text-fog">
          AI is the most powerful learning accelerator ever handed to a beginner — and the easiest way
          to skip the learning entirely. The difference is how you prompt. This page is the workflow
          that gives you proper results: real understanding AND real speed.
        </p>
      </Reveal>

      {/* principles */}
      <h2 className="mt-16 font-display text-2xl font-bold">The four rules</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {principles.map(([icon, title, body], i) => (
          <Reveal key={title} delay={(i % 2) * 110}>
            <div className="h-full rounded-xl border border-line bg-panel p-5 transition-all duration-300 hover:-translate-y-1 hover:border-ai/40">
              <span className="text-2xl">{icon}</span>
              <h3 className="mt-3 font-display font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-fog">{body}</p>
            </div>
          </Reveal>
        ))}
      </div>

      {/* workflow with prompts */}
      <h2 className="mt-16 font-display text-2xl font-bold">Copy-paste prompts for every stage</h2>
      <p className="mt-2 text-fog">Steal these. Each one is engineered to make the AI teach, not replace, you.</p>
      <div className="mt-6 space-y-8">
        {workflow.map(w => (
          <div key={w.stage} className="rounded-xl border border-ai/30 bg-ai/5 p-6">
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-ai">{w.stage}</p>
            <CodeBlock code={w.prompt} lang="prompt" />
            <p className="text-sm text-fog"><span className="text-ai">why it works:</span> {w.why}</p>
          </div>
        ))}
      </div>

      {/* AI in a real project workflow */}
      <h2 className="mt-16 font-display text-2xl font-bold">A full AI-assisted project loop</h2>
      <ol className="mt-6 space-y-4">
        {[
          ['Plan', 'Describe the feature to the AI and ask for an approach + edge cases before any code.'],
          ['Scaffold', 'Let AI generate boilerplate (config, repetitive JSX) — the stuff with no learning value.'],
          ['Implement', 'Write the core logic yourself. Ask questions when stuck, not for answers.'],
          ['Review', 'Paste your finished code for a severity-rated review; fix issues yourself.'],
          ['Test & document', 'Have AI propose test cases and draft the README — then verify both.'],
          ['Commit', 'Ask AI to help write a clear commit message from your git diff. (You learned why in the Git course.)'],
        ].map(([step, body], i) => (
          <li key={step} className="flex gap-4 rounded-xl border border-line bg-panel p-4">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ai/15 font-mono text-sm text-ai">{i + 1}</span>
            <div>
              <p className="font-display font-bold">{step}</p>
              <p className="text-sm text-fog">{body}</p>
            </div>
          </li>
        ))}
      </ol>

      {/* tools */}
      <h2 className="mt-16 font-display text-2xl font-bold">The current toolbox</h2>
      <div className="mt-6 overflow-hidden rounded-xl border border-line">
        {tools.map(([name, desc], i) => (
          <div key={name} className={`flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:gap-6 ${i % 2 ? 'bg-panel' : 'bg-panel2/50'}`}>
            <span className="w-56 shrink-0 font-mono text-sm text-ai">{name}</span>
            <span className="text-sm text-fog">{desc}</span>
          </div>
        ))}
      </div>

      <div className="mt-16 rounded-xl border border-ai/40 bg-ai/10 p-8 text-center">
        <h3 className="font-display text-xl font-bold">The golden rule</h3>
        <p className="mx-auto mt-3 max-w-xl leading-relaxed text-paper/90">
          If you could not have written it yourself given enough time,
          you are not ready to ship it. Use AI to shrink the time —
          never to skip the understanding.
        </p>
      </div>
    </div>
  )
}

import CodeBlock from '../components/CodeBlock.jsx'
import { Reveal } from '../components/fx.jsx'

// TODO(owner): after creating the GitHub template repo, replace this URL.
const REPO_URL = 'https://github.com/YOUR-USERNAME/immersive-learning-exercises'

const templates = [
  ['01-git-playground', 'A repo with pre-made history to practice log, branch, merge & conflict resolution safely.'],
  ['02-html-portfolio', 'Starter files + TODO comments to build your first semantic portfolio page.'],
  ['03-css-flexbox-lab', 'Broken layouts to fix — each folder is one flex/grid puzzle with a screenshot of the goal.'],
  ['04-js-mini-apps', 'Counter, to-do, quiz — HTML shells ready, you write the JavaScript.'],
  ['05-react-vite-starter', 'A Vite + React app with failing components to repair and features to add.'],
  ['06-tailwind-rebuilds', 'Screenshots of famous UI (cards, navbars, heroes) to recreate in pure Tailwind.'],
  ['07-threejs-scenes', 'Scene skeletons — add lights, materials and animation to bring them alive.'],
]

export default function PracticePage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-14">
      <Reveal>
        <p className="font-mono text-sm text-js">// practice repo · phase 3</p>
        <h1 className="mt-3 font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-7xl">
          Clone. <span className="text-stroke">Break.</span><br />Fix. <span className="italic text-js">Learn.</span>
        </h1>
      </Reveal>
      <p className="mt-7 max-w-2xl text-lg leading-relaxed text-fog">
        Theory sticks when your fingers do the work. The companion repository contains a
        template folder for every course — starter files, TODO-driven exercises, and solutions
        on a separate branch so you can check yourself.
      </p>

      <div className="mt-10 rounded-xl border border-line bg-panel p-6">
        <p className="font-mono text-xs uppercase tracking-widest text-fog">get started (this is also your first real Git practice!)</p>
        <CodeBlock lang="bash" code={`git clone ${REPO_URL}.git\ncd immersive-learning-exercises\n\n# each numbered folder = one course's exercises\ncd 04-js-mini-apps\n\n# stuck? solutions live on their own branch:\ngit switch solutions   # peek\ngit switch main        # back to work`} />
      </div>

      <h2 className="mt-14 font-display text-2xl font-bold">What's inside</h2>
      <div className="mt-6 space-y-3">
        {templates.map(([name, desc]) => (
          <div key={name} className="flex flex-col gap-1 rounded-xl border border-line bg-panel p-4 sm:flex-row sm:items-center sm:gap-6">
            <span className="w-56 shrink-0 font-mono text-sm text-js">📁 {name}</span>
            <span className="text-sm text-fog">{desc}</span>
          </div>
        ))}
      </div>

      <div className="mt-12 rounded-xl border border-js/30 bg-js/5 p-6">
        <h3 className="font-display font-bold">Suggested rhythm</h3>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-paper/90">
          <li>▸ Finish a course module on this site → open the matching template folder.</li>
          <li>▸ Work the TODOs without peeking; use hints in each folder's README first.</li>
          <li>▸ Compare with the solutions branch, then <em>delete your work and do it again from memory</em> — the repetition is the magic.</li>
          <li>▸ Push your completed exercises to your own GitHub — it becomes your portfolio.</li>
        </ul>
      </div>
    </div>
  )
}

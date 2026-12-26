import { Link } from 'react-router-dom'
import CodeBlock from '../components/CodeBlock.jsx'
import { Reveal } from '../components/fx.jsx'
import { courses, flatLessons } from '../data/index.js'
import { resources } from '../data/resources/index.js'
import { TrackLogo } from '../lib/logos.jsx'
import { usePageTitle } from '../lib/usePage.js'

const folderOf = (course, i) => `${String(i + 1).padStart(2, '0')}-${course.id}`

const setup = `mkdir web-practice
cd web-practice
git init

# one folder per track
mkdir ${courses.map(folderOf).join(' ')}

echo "# My web practice" > README.md
git add .
git commit -m "Start my practice repo"`

const daily = `# after each exercise
git add .
git commit -m "Solve the flexbox navbar exercise"
git push`

export default function PracticePage() {
  usePageTitle('Practice')
  return (
    <div className="mx-auto max-w-4xl px-6 py-14">
      <Reveal>
        <p className="font-mono text-sm text-js">// practice repo · phase 3</p>
        <h1 className="mt-3 font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-7xl">
          Build. <span className="text-stroke">Break.</span><br />Fix. <span className="italic text-js">Learn.</span>
        </h1>
      </Reveal>
      <p className="mt-7 max-w-2xl text-lg leading-relaxed text-fog">
        Theory sticks when your fingers do the work. Make one repository on your own computer,
        solve the exercise from each lesson in it, and push it to your GitHub.
      </p>

      <div className="mt-10 rounded-xl border border-line bg-panel p-6">
        <p className="font-mono text-xs uppercase tracking-widest text-fog">get started (this is also your first real Git practice!)</p>
        <CodeBlock lang="bash" code={setup} />
        <p className="text-sm leading-relaxed text-fog">
          On Windows, run this in Git Bash (it comes with Git). Then create an empty repository on GitHub and connect it. The{' '}
          <Link to="/learn/git/remotes" className="text-js underline">push, pull, clone</Link> lesson shows how, including signing in.
        </p>
        <CodeBlock lang="bash" code={daily} />
      </div>

      <h2 className="mt-14 font-display text-2xl font-bold">The exercises</h2>
      <p className="mt-2 text-fog">Each one opens its lesson. The task, a hint and a solution are at the end.</p>
      <div className="mt-6 space-y-3">
        {courses.map((course, i) => {
          const lessons = flatLessons(course).filter(l => l.exercise)
          return (
            <details key={course.id} className="rounded-xl border border-line bg-panel p-4">
              <summary className="cursor-pointer font-mono text-sm text-js">
                <span className="ml-1 inline-flex items-center gap-3 align-middle">
                  <TrackLogo id={course.id} size={16} /> {folderOf(course, i)}
                  <span className="text-fog">{lessons.length} exercises</span>
                </span>
              </summary>
              <ul className="mt-4 space-y-3">
                {lessons.map(l => (
                  <li key={l.id} className="text-sm leading-relaxed">
                    <Link to={`/learn/${course.id}/${l.id}`} className="text-js underline">{l.title}</Link>
                    <p className="text-fog">{l.exercise.task}</p>
                  </li>
                ))}
              </ul>
            </details>
          )
        })}
      </div>

      <h2 className="mt-14 font-display text-2xl font-bold">Build something of your own</h2>
      <p className="mt-2 max-w-2xl leading-relaxed">
        Finished a track? Pick a project. Each one has a checklist and no solution, so what you make is really yours.
      </p>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {courses.map(course => (
          <li key={course.id} className="rounded-xl border border-line bg-panel p-5">
            <Link to={`/resources/${course.id}#projects`} className="inline-flex items-center gap-3 text-js underline">
              <TrackLogo id={course.id} size={16} /> {course.name} projects
            </Link>
            <p className="mt-2 text-sm leading-relaxed">{resources[course.id].projects.map(p => p.title).join(' · ')}</p>
          </li>
        ))}
      </ul>

      <div className="mt-12 rounded-xl border border-js/30 bg-js/5 p-6">
        <h3 className="font-display font-bold">Suggested rhythm</h3>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-paper/90">
          <li>▸ Finish a lesson on this site → solve its exercise in the matching folder.</li>
          <li>▸ Work without peeking; open the hint before the solution.</li>
          <li>▸ Compare with the solution, then <em>delete your work and do it again from memory</em> — the repetition is the magic.</li>
          <li>▸ Commit and push every exercise to your own GitHub — it becomes a record of what you can do.</li>
        </ul>
      </div>
    </div>
  )
}

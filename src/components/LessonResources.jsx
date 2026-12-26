import { Link } from 'react-router-dom'
import { resources } from '../data/resources/index.js'
import { OutsideLink } from './ResourceParts.jsx'

// Shown at the end of a lesson: where to read more, and the track's own help pages.
export default function LessonResources({ course, lessonId }) {
  const links = resources[course.id].lessons[lessonId] ?? []
  return (
    <section className="mt-10 rounded-xl border border-line bg-panel p-6">
      <h2 className="font-display text-xl font-bold">Go deeper</h2>
      {links.length > 0 && (
        <ul className="mt-3 space-y-2">
          {links.map(([title, url]) => <li key={url}><OutsideLink url={url}>{title}</OutsideLink></li>)}
        </ul>
      )}
      <p className="mt-3 text-sm leading-relaxed">
        Stuck, or need a reminder? See the {course.name}{' '}
        <Link to={`/resources/${course.id}#cheat-sheet`} className="text-accent underline">cheat sheet</Link> and{' '}
        <Link to={`/resources/${course.id}#problems`} className="text-accent underline">common problems</Link>.
      </p>
    </section>
  )
}

// What every page may use to list courses and lessons. All lessons together are several times the
// size of the rest of the site, so only pages that show their content load them: one course with
// load.js, or everything with index.js.
import courses from './outlineData.js'

export { courses }
export const courseMap = Object.fromEntries(courses.map(c => [c.id, c]))
export const lessonCount = (course) => course.modules.reduce((n, m) => n + m.lessons.length, 0)
export const flatLessons = (course) => course.modules.flatMap(m => m.lessons.map(l => ({ ...l, moduleTitle: m.title })))

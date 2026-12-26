// The courses without what is inside the lessons. The build runs this file once and ships only its
// result (see vite.config.js), so it must not import anything a page needs.
import { courses } from './index.js'

export default courses.map(c => ({
  ...c,
  modules: c.modules.map(m => ({ title: m.title, lessons: m.lessons.map(({ id, title, minutes }) => ({ id, title, minutes })) })),
}))

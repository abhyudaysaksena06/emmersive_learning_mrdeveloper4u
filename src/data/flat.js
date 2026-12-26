// A course's lessons in order, each with its module's title, its quiz and its exercise checks.
//   quizzes[lesson.id] → [{ q, a: [correct, wrong, wrong, wrong], why }]
//   checks[lesson.id] → { file, starter, html, tests }, which turns the lesson's exercise into a
//   checked one. A lesson can also put these fields on its own exercise.
export const flatten = (course, quizzes = {}, checks = {}) =>
  course.modules.flatMap(m => m.lessons.map(l => ({
    ...l,
    moduleTitle: m.title,
    quiz: quizzes[l.id],
    exercise: l.exercise && { ...l.exercise, ...checks[l.id] },
  })))

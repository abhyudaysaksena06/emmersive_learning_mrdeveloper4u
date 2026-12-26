import { Navigate, useParams } from 'react-router-dom'
import { courseMap } from '../data/outline.js'
import { lessonPath, resumeLesson } from '../lib/next.js'
import { loadProgress } from '../lib/progress.js'
import NotFoundPage from './NotFoundPage.jsx'

// A course's own address opens the lesson the learner is up to.
export default function ResumeCourse() {
  const course = courseMap[useParams().courseId]
  if (!course) return <NotFoundPage />
  return <Navigate to={lessonPath(course, resumeLesson(course, loadProgress()))} replace />
}

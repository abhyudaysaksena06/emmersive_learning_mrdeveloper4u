import { Routes, Route, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import { ScrollProgress } from './components/fx.jsx'
import Landing from './pages/Landing.jsx'
import CoursePage from './pages/CoursePage.jsx'
import AIPage from './pages/AIPage.jsx'
import PracticePage from './pages/PracticePage.jsx'
import PlaygroundPage from './pages/PlaygroundPage.jsx'
import QuizzesPage from './pages/QuizzesPage.jsx'
import FunQuizPage from './pages/FunQuizPage.jsx'
import ResourcesPage from './pages/ResourcesPage.jsx'
import TrackResourcesPage from './pages/TrackResourcesPage.jsx'
import ReviewPage from './pages/ReviewPage.jsx'
import AccountPage from './pages/AccountPage.jsx'
import { startAccount } from './lib/account.js'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

export default function App() {
  useEffect(startAccount, [])
  return (
    <div className="min-h-screen flex flex-col">
      <ScrollToTop />
      <ScrollProgress />
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/learn/:courseId" element={<CoursePage />} />
          <Route path="/learn/:courseId/:lessonId" element={<CoursePage />} />
          <Route path="/ai" element={<AIPage />} />
          <Route path="/practice" element={<PracticePage />} />
          <Route path="/playground" element={<PlaygroundPage />} />
          <Route path="/quizzes" element={<QuizzesPage />} />
          <Route path="/quizzes/:quizId" element={<FunQuizPage />} />
          <Route path="/resources" element={<ResourcesPage />} />
          <Route path="/resources/:courseId" element={<TrackResourcesPage />} />
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/account" element={<AccountPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

import { Routes, Route, useLocation, useNavigationType } from 'react-router-dom'
import { lazy, Suspense, useEffect, useRef } from 'react'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import { ScrollProgress } from './components/fx.jsx'
import { startAccount } from './lib/account.js'
import { SITE_TITLE } from './lib/usePage.js'

// each page is its own file, so a lesson does not wait for the playground to download
const Landing = lazy(() => import('./pages/Landing.jsx'))
const CoursesPage = lazy(() => import('./pages/CoursesPage.jsx'))
const ResumeCourse = lazy(() => import('./pages/ResumeCourse.jsx'))
const CoursePage = lazy(() => import('./pages/CoursePage.jsx'))
const AIPage = lazy(() => import('./pages/AIPage.jsx'))
const PracticePage = lazy(() => import('./pages/PracticePage.jsx'))
const PlaygroundPage = lazy(() => import('./pages/PlaygroundPage.jsx'))
const PlaygroundWorkspace = lazy(() => import('./pages/PlaygroundWorkspace.jsx'))
const QuizzesPage = lazy(() => import('./pages/QuizzesPage.jsx'))
const FunQuizPage = lazy(() => import('./pages/FunQuizPage.jsx'))
const ResourcesPage = lazy(() => import('./pages/ResourcesPage.jsx'))
const TrackResourcesPage = lazy(() => import('./pages/TrackResourcesPage.jsx'))
const ReviewPage = lazy(() => import('./pages/ReviewPage.jsx'))
const AccountPage = lazy(() => import('./pages/AccountPage.jsx'))
const PricingPage = lazy(() => import('./pages/PricingPage.jsx'))
const SupportPage = lazy(() => import('./pages/SupportPage.jsx'))
const PolicyPage = lazy(() => import('./pages/PolicyPage.jsx'))
const CertificatePage = lazy(() => import('./pages/CertificatePage.jsx'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'))

// On every page change: back to the top, except when going back in the history, and the
// keyboard focus moves to the new page instead of staying on a link that is gone.
// Pages without a title of their own get the site's.
function PageChange({ mainRef }) {
  const { pathname } = useLocation()
  const type = useNavigationType()
  const shown = useRef(pathname)
  useEffect(() => {
    if (shown.current === pathname) return
    shown.current = pathname
    document.title = SITE_TITLE
    if (type !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' })
    mainRef.current?.focus({ preventScroll: true })
  }, [pathname, type, mainRef])
  return null
}

export default function App() {
  const mainRef = useRef(null)
  useEffect(startAccount, [])
  return (
    <div className="min-h-screen flex flex-col">
      <a href="#main" className="fixed left-4 top-2 z-[70] -translate-y-20 rounded-lg bg-accent px-4 py-2 text-ink focus:translate-y-0">
        Skip to the content
      </a>
      <PageChange mainRef={mainRef} />
      <ScrollProgress />
      <Navbar />
      <main id="main" ref={mainRef} tabIndex={-1} className="flex-1 outline-none">
        <Suspense fallback={<p role="status" className="min-h-screen px-6 py-20 text-center text-fog">Loading…</p>}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/learn" element={<CoursesPage />} />
            <Route path="/learn/:courseId" element={<ResumeCourse />} />
            <Route path="/learn/:courseId/:lessonId" element={<CoursePage />} />
            <Route path="/ai" element={<AIPage />} />
            <Route path="/practice" element={<PracticePage />} />
            <Route path="/playground" element={<PlaygroundPage />} />
            <Route path="/playground/:itemId" element={<PlaygroundWorkspace />} />
            <Route path="/quizzes" element={<QuizzesPage />} />
            <Route path="/quizzes/:quizId" element={<FunQuizPage />} />
            <Route path="/resources" element={<ResourcesPage />} />
            <Route path="/resources/:courseId" element={<TrackResourcesPage />} />
            <Route path="/review" element={<ReviewPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/support" element={<SupportPage />} />
            <Route path="/privacy" element={<PolicyPage key="privacy" id="privacy" />} />
            <Route path="/terms" element={<PolicyPage key="terms" id="terms" />} />
            <Route path="/refunds" element={<PolicyPage key="refunds" id="refunds" />} />
            <Route path="/certificate/:id" element={<CertificatePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}

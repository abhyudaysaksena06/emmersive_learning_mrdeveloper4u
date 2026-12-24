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
import ReviewPage from './pages/ReviewPage.jsx'
import AccountPage from './pages/AccountPage.jsx'
import PricingPage from './pages/PricingPage.jsx'
import SupportPage from './pages/SupportPage.jsx'
import PolicyPage from './pages/PolicyPage.jsx'
import CertificatePage from './pages/CertificatePage.jsx'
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
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/support" element={<SupportPage />} />
          <Route path="/privacy" element={<PolicyPage key="privacy" id="privacy" />} />
          <Route path="/terms" element={<PolicyPage key="terms" id="terms" />} />
          <Route path="/refunds" element={<PolicyPage key="refunds" id="refunds" />} />
          <Route path="/certificate/:id" element={<CertificatePage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

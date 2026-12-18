import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import { Stats, About, VisionMission, Achievements, Services, Products, Future, Agency } from './components/Sections'
import Contact, { EnquiryFormCard } from './components/Contact'
import Footer from './components/Footer'
import AdminDashboard from './components/AdminDashboard'
import { LangProvider } from './lang'

function isAdminRoute() {
  if (typeof window === 'undefined') return false
  return window.location.hash === '#admin' || window.location.pathname === '/admin'
}

export default function App() {
  const [isAdmin, setIsAdmin] = useState(isAdminRoute)
  const [ready, setReady] = useState(() =>
    typeof document !== 'undefined' ? !document.getElementById('itpl-intro') : true
  )
  const [showPopup, setShowPopup] = useState(false)
  const [popupCount, setPopupCount] = useState(0)

  useEffect(() => {
    const openForm = () => setShowPopup(true)
    window.addEventListener('itpl-open-enquiry', openForm)
    return () => window.removeEventListener('itpl-open-enquiry', openForm)
  }, [])

  useEffect(() => {
    if (!ready || isAdmin || showPopup || popupCount >= 2) return undefined
    const delay = popupCount === 0 ? 2000 : 8000
    const timer = setTimeout(() => {
      setShowPopup(true)
      setPopupCount((c) => c + 1)
    }, delay)
    return () => clearTimeout(timer)
  }, [ready, isAdmin, showPopup, popupCount])

  useEffect(() => {
    const syncRoute = () => setIsAdmin(isAdminRoute())
    window.addEventListener('hashchange', syncRoute)
    window.addEventListener('popstate', syncRoute)
    return () => {
      window.removeEventListener('hashchange', syncRoute)
      window.removeEventListener('popstate', syncRoute)
    }
  }, [])

  useEffect(() => {
    if (isAdmin && typeof document !== 'undefined') {
      const intro = document.getElementById('itpl-intro')
      if (intro) intro.remove()
      setReady(true)
    }
  }, [isAdmin])

  useEffect(() => {
    if (!document.getElementById('itpl-intro')) {
      setReady(true)
      return
    }
    const reveal = () => setReady(true)
    document.addEventListener('itpl-intro-start-reveal', reveal)
    document.addEventListener('itpl-intro-done', reveal)
    const fallback = setTimeout(reveal, 7000)
    return () => {
      document.removeEventListener('itpl-intro-start-reveal', reveal)
      document.removeEventListener('itpl-intro-done', reveal)
      clearTimeout(fallback)
    }
  }, [])

  if (isAdmin) {
    return (
      <AdminDashboard
        onExit={() => {
          window.location.hash = ''
          setIsAdmin(false)
        }}
      />
    )
  }

  return (
    <LangProvider>
      <Navbar ready={ready} />
      <main>
        <Hero ready={ready} />
        <div className="bg-zone">
          <div className="bg-zone-clip" aria-hidden="true">
            <div className="bg-zone-bg" />
          </div>
          <Stats />
          <About />
        </div>
        <VisionMission />
        <Achievements />
        <Services />
        <Products />
        <Future />
        <Agency />
        <Contact />
      </main>
      <Footer />
      <AnimatePresence>
        {showPopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowPopup(false)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 900,
              background: 'rgba(5, 15, 44, 0.68)',
              backdropFilter: 'blur(6px)',
              display: 'grid',
              placeItems: 'center',
              padding: 16,
              overflowY: 'auto',
            }}
          >
            <motion.div
              className="cb"
              initial={{ opacity: 0, scale: 0.9, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 16 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: 'min(480px, 100%)',
                margin: 'auto',
                boxShadow: '0 30px 80px -20px rgba(0, 0, 0, 0.6)',
              }}
            >
              <EnquiryFormCard onClose={() => setShowPopup(false)} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </LangProvider>
  )
}

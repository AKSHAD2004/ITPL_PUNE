import { useEffect, useState } from 'react'
import { motion, useScroll, useSpring } from 'framer-motion'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import { Stats, About, VisionMission, Achievements, Services, Products, Future, Agency } from './components/Sections'
import Contact from './components/Contact'
import Footer from './components/Footer'
import { LangProvider } from './lang'

export default function App() {
  const [ready, setReady] = useState(() =>
    typeof document !== 'undefined' ? !document.getElementById('itpl-intro') : true
  )
  const { scrollYProgress } = useScroll()
  const sx = useSpring(scrollYProgress, { stiffness: 120, damping: 24 })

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

  return (
    <LangProvider>
      <motion.div className="progress" style={{ scaleX: sx }} />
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
    </LangProvider>
  )
}

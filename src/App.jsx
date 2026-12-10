import { useCallback, useState } from 'react'
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import Loader from './components/Loader'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import { Stats, About, VisionMission, Achievements, Services, Products, Future, Agency } from './components/Sections'
import Contact from './components/Contact'
import Footer from './components/Footer'

export default function App() {
  const [loading, setLoading] = useState(true)
  const done = useCallback(() => setLoading(false), [])
  const { scrollYProgress } = useScroll()
  const sx = useSpring(scrollYProgress, { stiffness: 120, damping: 24 })

  return (
    <>
      <AnimatePresence>{loading && <Loader key="loader" onDone={done} />}</AnimatePresence>
      <motion.div className="progress" style={{ scaleX: sx }} />
      <Navbar />
      <main>
        <Hero ready={!loading} />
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
    </>
  )
}

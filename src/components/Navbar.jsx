import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { NAV } from '../data'

export default function Navbar() {
  const [stuck, setStuck] = useState(false)
  const [open, setOpen] = useState(false)
  const [act, setAct] = useState('')

  useEffect(() => {
    const on = () => setStuck(window.scrollY > 30)
    on()
    window.addEventListener('scroll', on, { passive: true })
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setAct(e.target.id)), { rootMargin: '-45% 0px -50% 0px' })
    NAV.forEach(([id]) => { const el = document.getElementById(id); el && io.observe(el) })
    return () => { window.removeEventListener('scroll', on); io.disconnect() }
  }, [])

  useEffect(() => {
    document.body.classList.toggle('lock', open)
    return () => document.body.classList.remove('lock')
  }, [open])

  return (
    <>
      <header className={`nav ${stuck ? 'stuck' : ''}`} style={{ zIndex: 300 }}>
        <div className="wrap nav-in">
          <a href="#top" className="brand" aria-label="ITPL home"><img src="logo.png" alt="ITPL" /></a>
          <nav className="menu" aria-label="Main">
            {NAV.map(([id, label]) => <a key={id} href={`#${id}`} className={act === id ? 'act' : ''}>{label}</a>)}
          </nav>
          <button className={`burger ${open ? 'open' : ''}`} onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}><i /></button>
        </div>
      </header>
      <AnimatePresence>
        {open && (
          <motion.div className="drawer" initial={{ clipPath: 'circle(0% at 90% 40px)' }} animate={{ clipPath: 'circle(150% at 90% 40px)' }} exit={{ clipPath: 'circle(0% at 90% 40px)' }} transition={{ duration: 0.55, ease: [0.7, 0, 0.2, 1] }}>
            {NAV.map(([id, label], i) => (
              <motion.a key={id} className="l" href={`#${id}`} onClick={() => setOpen(false)} initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 + i * 0.07 }}>{label}</motion.a>
            ))}
            <a className="btn y" href="#agency" onClick={() => setOpen(false)}>Authorized Taluka Agency →</a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

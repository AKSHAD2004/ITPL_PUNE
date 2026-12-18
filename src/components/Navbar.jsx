import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { getData } from '../data'
import { useLang } from '../lang'
import { createLogoAdminTrigger } from '../adminStore'

function LangSwitch({ lang, setLang }) {
  return (
    <div className="lang-sw" role="group" aria-label="Language switch">
      <button
        type="button"
        className={lang === 'en' ? 'on' : ''}
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
      >
        EN
      </button>
      <button
        type="button"
        className={lang === 'mr' ? 'on' : ''}
        onClick={() => setLang('mr')}
        aria-pressed={lang === 'mr'}
      >
        मराठी
      </button>
    </div>
  )
}

export default function Navbar({ ready = true }) {
  const { lang, setLang } = useLang()
  const navItems = getData(lang).nav
  const [stuck, setStuck] = useState(false)
  const [open, setOpen] = useState(false)
  const [act, setAct] = useState('')
  const handleLogoClick = useMemo(() => createLogoAdminTrigger(), [])

  useEffect(() => {
    const on = () => setStuck(window.scrollY > 30)
    on()
    window.addEventListener('scroll', on, { passive: true })
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setAct(e.target.id)), { rootMargin: '-45% 0px -50% 0px' })
    navItems.forEach(([id]) => { const el = document.getElementById(id); el && io.observe(el) })
    return () => { window.removeEventListener('scroll', on); io.disconnect() }
  }, [navItems])

  useEffect(() => {
    document.body.classList.toggle('lock', open)
    return () => document.body.classList.remove('lock')
  }, [open])

  return (
    <>
      <header className={`nav ${stuck ? 'stuck' : ''}`} style={{ zIndex: 300 }}>
        <div className="wrap nav-in">
          <a href="#top" className="brand" aria-label="ITPL home" onClick={handleLogoClick}>
            <motion.img
              src="logo.png"
              alt="ITPL"
              initial={false}
              animate={{ opacity: ready ? 1 : 0, scale: ready ? 1 : 0.88 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            />
          </a>
          <div className="nav-right">
            <nav className="menu" aria-label="Main">
              {navItems.map(([id, label]) => <a key={id} href={`#${id}`} className={act === id ? 'act' : ''}>{label}</a>)}
            </nav>
            <LangSwitch lang={lang} setLang={setLang} />
            <button className={`burger ${open ? 'open' : ''}`} onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}><i /></button>
          </div>
        </div>
      </header>
      <AnimatePresence>
        {open && (
          <motion.div className="drawer" initial={{ clipPath: 'circle(0% at 90% 40px)' }} animate={{ clipPath: 'circle(150% at 90% 40px)' }} exit={{ clipPath: 'circle(0% at 90% 40px)' }} transition={{ duration: 0.55, ease: [0.7, 0, 0.2, 1] }}>
            {navItems.map(([id, label], i) => (
              <motion.a key={id} className="l" href={`#${id}`} onClick={() => setOpen(false)} initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 + i * 0.07 }}>{label}</motion.a>
            ))}
            <LangSwitch lang={lang} setLang={setLang} />
            <a
              className="btn y"
              href="#contact"
              onClick={(e) => {
                e.preventDefault()
                setOpen(false)
                window.dispatchEvent(new CustomEvent('itpl-open-enquiry'))
              }}
            >
              {lang === 'en' ? 'Authorized Taluka Agency →' : 'एजन्सी घ्या →'}
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

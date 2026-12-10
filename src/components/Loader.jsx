import { useEffect } from 'react'
import { motion } from 'framer-motion'

const L1 = 'डिजिटल'
const L2 = 'तंत्रज्ञानातून'
const L3 = 'प्रगतीकडे वाटचाल!'

/* Marathi letters must stay together (conjuncts), so animate per word, not per code point */
const words = [
  { t: L1, c: 'y' },
  { t: L2, c: '' },
  { t: L3, c: '' },
]

export default function Loader({ onDone }) {
  useEffect(() => {
    document.body.classList.add('lock')
    const t = setTimeout(onDone, 3900)
    return () => {
      clearTimeout(t)
      document.body.classList.remove('lock')
    }
  }, [onDone])

  const exit = { duration: 0.95, ease: [0.76, 0, 0.24, 1], delay: 0.15 }
  return (
    <motion.div className="loader" initial={{ opacity: 1 }} exit={{ opacity: 1, transition: { delay: 1.2 } }} aria-label="Loading ITPL">
      <motion.div className="half t" initial={{ y: 0 }} exit={{ y: '-101%' }} transition={exit} />
      <motion.div className="half bt" initial={{ y: 0 }} exit={{ y: '101%' }} transition={exit} />

      <motion.svg className="hexes" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" exit={{ opacity: 0 }}>
        {[...Array(14)].map((_, i) => {
          const cx = 40 + (i % 5) * 80 + (Math.floor(i / 5) % 2) * 40
          const cy = 90 + Math.floor(i / 5) * 140 + (i % 5) * 30
          const pts = [0, 1, 2, 3, 4, 5].map((k) => {
            const a = (Math.PI / 3) * k + Math.PI / 6
            return `${cx + 44 * Math.cos(a)},${cy + 44 * Math.sin(a)}`
          }).join(' ')
          return (
            <motion.polygon key={i} points={pts} fill="none" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round"
              initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 0.8 }}
              transition={{ duration: 1.4, delay: 0.1 + i * 0.09, ease: 'easeInOut' }} />
          )
        })}
      </motion.svg>

      <motion.div className="core" exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.35 } }}>
        <motion.div className="logo-card" initial={{ scale: 0.4, opacity: 0, rotate: -8 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 160, damping: 14, delay: 0.25 }}>
          <img src="logo.png" alt="ITPL" />
        </motion.div>

        <h1>
          {words.map((w, i) => (
            <span key={i} style={{ display: 'block', overflow: 'hidden', paddingBottom: 4 }}>
              <motion.span className={`ch ${w.c}`} initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 0.7, delay: 1 + i * 0.22, ease: [0.2, 0.8, 0.2, 1] }}>
                {w.t}
              </motion.span>
            </span>
          ))}
        </h1>

        <div className="bar"><motion.i initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 3.1, delay: 0.4, ease: 'easeInOut' }} style={{ display: 'block', height: '100%' }} /></div>
        <motion.small initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }}>LET'S CONNECT EVERY VILLAGE WITH TECHNOLOGY</motion.small>
      </motion.div>
    </motion.div>
  )
}

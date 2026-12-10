import { useEffect, useRef, useState } from 'react'
import { motion, useInView, animate } from 'framer-motion'

/* scroll-reveal wrapper */
export function Reveal({ children, delay = 0, x = 0, y = 36, scale = 1, className, as = 'div', ...rest }) {
  const M = motion[as] || motion.div
  return (
    <M
      className={className}
      initial={{ opacity: 0, x, y, scale }}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.8, delay, ease: [0.2, 0.7, 0.2, 1] }}
      {...rest}
    >
      {children}
    </M>
  )
}

/* animated number */
export function Counter({ to, suffix = '', plain = false }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!inView) return
    const c = animate(0, to, { duration: 1.8, ease: 'easeOut', onUpdate: (x) => setV(Math.round(x)) })
    return () => c.stop()
  }, [inView, to])
  return <span ref={ref}>{plain ? v : v.toLocaleString('en-IN')}{v >= to ? suffix : ''}</span>
}

/* blue section tab, like the PDF headings */
export function Tab({ children }) {
  return (
    <Reveal x={-30} y={0} className="tab">
      <span>{children}</span>
    </Reveal>
  )
}

/* honeycomb pattern used on the PDF cover */
export function Hexes({ className = 'hex-bg' }) {
  return (
    <svg className={className} viewBox="0 0 600 700" preserveAspectRatio="xMinYMin slice" aria-hidden="true">
      <defs>
        <pattern id="hx" width="70" height="121" patternUnits="userSpaceOnUse" patternTransform="scale(1.1)">
          <path d="M35 0 70 20v40L35 80 0 60V20zM35 80l35 20v21M35 80 0 100v21" fill="none" stroke="#fff" strokeWidth="1.2" />
          <circle cx="35" cy="0" r="3" fill="#fff" /><circle cx="70" cy="20" r="3" fill="#fff" /><circle cx="0" cy="60" r="3" fill="#fff" />
        </pattern>
        <linearGradient id="hxm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="0.6" stopColor="#fff" stopOpacity=".1" /><stop offset="1" stopColor="#000" /></linearGradient>
        <mask id="hxk"><rect width="600" height="700" fill="url(#hxm)" /></mask>
      </defs>
      <rect width="600" height="700" fill="url(#hx)" mask="url(#hxk)" />
    </svg>
  )
}

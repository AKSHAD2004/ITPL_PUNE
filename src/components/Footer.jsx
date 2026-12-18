import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { PHONES } from '../data'
import { useLang } from '../lang'
import { createLogoAdminTrigger } from '../adminStore'

export default function Footer() {
  const { lang } = useLang()
  const en = lang === 'en'
  const handleLogoClick = useMemo(() => createLogoAdminTrigger(), [])
  return (
    <>
      <footer>
        <div className="wrap">
          <div className="brand" onClick={handleLogoClick}><img src="logo.png" alt="ITPL" /></div>
          <p className="it">Let's Connect Every Village with Technology!</p>
          <p style={{ marginTop: 10, whiteSpace: 'nowrap', fontSize: 'clamp(10.5px, 2.8vw, 15px)' }}>
            GSTIN: 27AAECI1576L2Z7 &nbsp;|&nbsp; CIN: U72200PN2016PTC164525
          </p>
        </div>
      </footer>

      <div className="mbar">
        <motion.a className="btn b mbar-call" href={`tel:+91${PHONES[2]}`} whileTap={{ scale: 0.95 }}>
          <svg className="mbar-phone-ic" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
            <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z" />
          </svg>
          <span>{en ? 'Call Now' : 'कॉल करा'}</span>
        </motion.a>
        <motion.a
          className="btn y mbar-join"
          href="#contact"
          whileTap={{ scale: 0.95 }}
          onClick={(e) => {
            e.preventDefault()
            window.dispatchEvent(new CustomEvent('itpl-open-enquiry'))
          }}
        >
          <span>{en ? 'Join Network' : 'एजन्सी घ्या'}</span>
          <span className="mbar-arr" aria-hidden="true">→</span>
        </motion.a>
      </div>
    </>
  )
}

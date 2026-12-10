import { motion } from 'framer-motion'
import { PHONES } from '../data'
import { useLang } from '../lang'

export default function Footer() {
  const { lang } = useLang()
  const en = lang === 'en'
  return (
    <>
      <footer>
        <div className="wrap">
          <div className="brand"><img src="logo.png" alt="ITPL" /></div>
          <p className="it">Let's Connect Every Village with Technology!</p>
          <p style={{ marginTop: 10 }}>GSTIN: 27AAECI1576L2Z7 &nbsp;|&nbsp; CIN: U72200PN2016PTC164525</p>
        </div>
      </footer>

      <motion.a
        className="fab"
        href={`https://wa.me/91${PHONES[0]}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 16, delay: 0.4 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.92 }}
      >
        <svg viewBox="0 0 32 32" width="30" height="30" fill="#fff" aria-hidden="true">
          <path d="M16.002 3.2C8.943 3.2 3.2 8.943 3.2 16.002c0 2.257.59 4.46 1.71 6.4L3.09 29.05l6.81-1.786a12.74 12.74 0 0 0 6.102 1.558h.005c7.058 0 12.798-5.742 12.798-12.802 0-3.42-1.332-6.635-3.75-9.054A12.72 12.72 0 0 0 16.002 3.2zm7.456 18.21c-.315.887-1.83 1.694-2.55 1.802-.652.098-1.478.14-2.384-.148-.55-.175-1.255-.408-2.16-.798-3.8-1.64-6.283-5.468-6.473-5.722-.19-.253-1.547-2.06-1.547-3.93 0-1.87.98-2.79 1.327-3.17.348-.38.76-.475 1.013-.475.253 0 .506.002.728.013.234.012.548-.089.857.654.316.76 1.076 2.63 1.17 2.82.096.19.16.412.032.665-.126.254-.19.412-.38.634-.19.222-.4.496-.57.665-.19.19-.388.396-.167.776.222.38.985 1.624 2.115 2.63 1.452 1.294 2.677 1.696 3.057 1.886.38.19.602.158.823-.095.222-.254.95-1.108 1.203-1.488.253-.38.506-.317.854-.19.348.126 2.216 1.045 2.596 1.235.38.19.633.285.728.443.095.158.095.918-.22 1.804z" />
        </svg>
      </motion.a>

      <div className="mbar">
        <motion.a className="btn b mbar-call" href={`tel:+91${PHONES[0]}`} whileTap={{ scale: 0.95 }}>
          <svg className="mbar-phone-ic" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
            <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z" />
          </svg>
          <span>{en ? 'Call Now' : 'कॉल करा'}</span>
        </motion.a>
        <motion.a className="btn y mbar-join" href="#contact" whileTap={{ scale: 0.95 }}>
          <span>{en ? 'Join Network' : 'नेटवर्क जोडा'}</span>
          <span className="mbar-arr" aria-hidden="true">→</span>
        </motion.a>
      </div>
    </>
  )
}

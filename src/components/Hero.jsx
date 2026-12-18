import { motion } from 'framer-motion'
import { Hexes } from './ui'
import { useLang } from '../lang'

const up = (d) => ({ initial: { opacity: 0, y: 40 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay: d, ease: [0.2, 0.7, 0.2, 1] } })

export default function Hero({ ready }) {
  const { lang } = useLang()
  const en = lang === 'en'
  const p = (d) => ({ ...up(d), animate: ready ? up(d).animate : up(d).initial })
  return (
    <section className="hero" id="top">
      <Hexes />
      <motion.div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(600px 400px at 85% 25%,rgba(255,255,255,.28),transparent 70%)', pointerEvents: 'none' }} animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 6, repeat: Infinity }} />
      <div className="wrap">
        <div>
          <motion.div className="cap" {...p(0.05)}>Company Profile &amp; Authorized Agency Business Opportunity</motion.div>
          <motion.h1 {...p(0.2)}>
            <span className="yl">{en ? 'Moving Forward' : 'डिजिटल तंत्रज्ञानातून'}</span>
            <span className="wh">{en ? 'With Digital Tech!' : 'प्रगतीकडे वाटचाल!'}</span>
          </motion.h1>
          <motion.p className="sub" {...p(0.35)}>
            {en
              ? 'ITPL is a software and digital technology company incorporated on 16 May 2016. We are driving digital transformation across education and business sectors.'
              : 'ITPL ही 16 मे 2016 रोजी रजिस्टर झालेली सॉफ्टवेअर आणि डिजिटल टेक्नॉलॉजी कंपनी आहे. आम्ही शिक्षण आणि व्यावसायिक क्षेत्रामध्ये डिजिटल परिवर्तन घडवून आणण्यासाठी कार्यरत आहोत.'}
          </motion.p>
          <motion.div className="ctas" {...p(0.5)}>
            <a
              className="btn y"
              href="#contact"
              onClick={(e) => {
                e.preventDefault()
                window.dispatchEvent(new CustomEvent('itpl-open-enquiry'))
              }}
            >
              {en ? 'Authorized Taluka Agency →' : 'एजन्सी घ्या →'}
            </a>
            <a className="btn o" href="#products">{en ? 'Explore 40+ Products' : '40+ प्रॉडक्ट्स पहा'}</a>
          </motion.div>
        </div>

        <motion.div className="hexpic" initial={{ opacity: 0, scale: 0.7, rotate: -10 }} animate={ready ? { opacity: 1, scale: 1, rotate: 0 } : {}} transition={{ type: 'spring', stiffness: 70, damping: 14, delay: 0.3 }}>
          <div className="glow" />
          <motion.div style={{ position: 'absolute', inset: 0 }} animate={{ y: [0, -14, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}>
            <div className="ring" />
            <div className="img"><img src="img/cover-phone.jpg" alt="Digital technology on mobile and laptop" /></div>
          </motion.div>
          <motion.div className="pill p1" animate={{ y: [0, -10, 0] }} transition={{ duration: 4.5, repeat: Infinity }}><b>3,000+</b> {en ? 'Businesses' : 'व्यवसाय'}</motion.div>
          <motion.div className="pill p2" animate={{ y: [0, 10, 0] }} transition={{ duration: 5, repeat: Infinity }}><b>40+</b> {en ? 'Products' : 'प्रॉडक्ट्स'}</motion.div>
          <motion.div className="pill p3" animate={{ y: [0, -12, 0] }} transition={{ duration: 5.5, repeat: Infinity }}><b>2,000+</b> {en ? 'Students' : 'विद्यार्थी'}</motion.div>
        </motion.div>
      </div>
      <div className="diag" />
      <div className="scroll-ind" />
    </section>
  )
}

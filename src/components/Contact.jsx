import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Reveal, Tab } from './ui'
import { BRANCHES, PHONES } from '../data'
import { useLang } from '../lang'
import { addEnquiry, addPremiumMember, findEnquiryByPhone, getNextTalukaStats, loadDashboardData } from '../adminStore'
import { DISTRICT_NAMES, MAHARASHTRA_DISTRICTS } from '../maharashtraData'

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(false)
    if (window.Razorpay) return resolve(true)
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export function EnquiryFormCard({ onClose }) {
  const { lang } = useLang()
  const en = lang === 'en'
  const [f, setF] = useState({ name: '', phone: '', district: '', taluka: '', topic: 'Authorized Taluka Agency' })
  const [talukaStats, setTalukaStats] = useState(null)
  const [duplicateMsg, setDuplicateMsg] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submittedEntry, setSubmittedEntry] = useState(null)
  const [showPremiumForm, setShowPremiumForm] = useState(false)
  const [premiumForm, setPremiumForm] = useState({ name: '', phone: '', email: '', district: '', taluka: '' })
  const [payLoading, setPayLoading] = useState(false)
  const [payError, setPayError] = useState('')
  const [premiumPaid, setPremiumPaid] = useState(null)
  const talukas = f.district ? MAHARASHTRA_DISTRICTS[f.district] || [] : []
  const premTalukas = premiumForm.district ? MAHARASHTRA_DISTRICTS[premiumForm.district] || [] : []

  useEffect(() => {
    if (!f.district || !f.taluka) return undefined
    const id = setInterval(() => {
      const next = getNextTalukaStats(f.district, f.taluka, (synced) => {
        setTalukaStats((prev) =>
          prev
            ? {
                enquiry: Math.max(prev.enquiry, synced.enquiry),
                connected: Math.max(prev.connected, synced.connected),
              }
            : synced
        )
      })
      if (next) {
        setTalukaStats((prev) =>
          prev
            ? {
                enquiry: Math.max(prev.enquiry + 1, next.enquiry),
                connected: Math.max(prev.connected, next.connected),
              }
            : next
        )
      }
    }, 4000)
    return () => clearInterval(id)
  }, [f.district, f.taluka])
  const set = (k) => (e) => {
    if (k === 'district') {
      setF({ ...f, district: e.target.value, taluka: '' })
      setTalukaStats(null)
      return
    }
    if (k === 'taluka') {
      const val = e.target.value
      setF({ ...f, taluka: val })
      if (!val) {
        setTalukaStats(null)
        return
      }
      const localStats = getNextTalukaStats(f.district, val, (synced) => {
        setTalukaStats(synced)
      })
      setTalukaStats(localStats)
      return
    }
    if (k === 'phone') {
      const digits = e.target.value.replace(/\D/g, '').slice(0, 10)
      setDuplicateMsg('')
      setF({ ...f, phone: digits })
      return
    }
    setF({ ...f, [k]: e.target.value })
  }
  const setPrem = (k) => (e) => {
    setPayError('')
    if (k === 'district') {
      setPremiumForm({ ...premiumForm, district: e.target.value, taluka: '' })
      return
    }
    if (k === 'phone') {
      const digits = e.target.value.replace(/\D/g, '').slice(0, 10)
      setPremiumForm({ ...premiumForm, phone: digits })
      return
    }
    setPremiumForm({ ...premiumForm, [k]: e.target.value })
  }
  const submit = async (e) => {
    e.preventDefault()
    setDuplicateMsg('')
    setSubmitting(true)
    const existing = await findEnquiryByPhone(f.phone)
    setSubmitting(false)
    if (existing) {
      const prevTaluka = existing.taluka ? ` (${existing.taluka})` : ''
      setDuplicateMsg(
        en
          ? `This mobile number has already been filled for another taluka${prevTaluka}.`
          : `हा मोबाईल नंबर आधीच दुसऱ्या तालुक्यासाठी${prevTaluka} भरलेला आहे.`
      )
      return
    }
    const location = `${f.taluka}, ${f.district}`
    const saved = addEnquiry({
      name: f.name,
      phone: f.phone,
      taluka: location,
      topic: f.topic,
      source: 'Website Form',
    })
    if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
      window.fbq('track', 'Lead', { content_name: f.topic, content_category: location })
    }
    setSubmittedEntry({
      name: saved.name,
      phone: saved.phone,
      district: f.district,
      taluka: f.taluka,
      topic: saved.topic,
    })
    setPremiumForm({
      name: saved.name,
      phone: saved.phone,
      email: '',
      district: f.district,
      taluka: f.taluka,
    })
    setShowPremiumForm(false)
    setPremiumPaid(null)
    setPayError('')
    setTalukaStats(null)
    setF({ name: '', phone: '', district: '', taluka: '', topic: 'Authorized Taluka Agency' })
  }

  const handlePremiumPayment = async (e) => {
    e.preventDefault()
    setPayError('')
    const { settings } = loadDashboardData()
    const keyId = String(settings?.razorpayKeyId || '').trim()
    const feeInr = Number(settings?.premiumFeeInr) > 0 ? Number(settings.premiumFeeInr) : 99

    if (!keyId) {
      setPayError(
        en
          ? 'Payment gateway is currently unavailable. Please contact support.'
          : 'पेमेंट गेटवे सध्या उपलब्ध नाही. कृपया सपोर्टशी संपर्क साधा.'
      )
      return
    }

    setPayLoading(true)
    const loaded = await loadRazorpayScript()
    if (!loaded || !window.Razorpay) {
      setPayLoading(false)
      setPayError(en ? 'Unable to load Razorpay Checkout. Please check your internet connection.' : 'Razorpay Checkout लोड होऊ शकले नाही. कृपया इंटरनेट तपासा.')
      return
    }

    const rzp = new window.Razorpay({
      key: keyId,
      amount: Math.round(feeInr * 100),
      currency: 'INR',
      international: false,
      name: 'ITPL (InfoTech Pvt. Ltd.)',
      description: 'ITPL Premium Membership',
      prefill: {
        name: premiumForm.name,
        email: premiumForm.email,
        contact: premiumForm.phone,
      },
      notes: {
        district: premiumForm.district,
        taluka: premiumForm.taluka,
      },
      theme: { color: '#0a1f5c' },
      handler: (response) => {
        setPayLoading(false)
        if (!response?.razorpay_payment_id) {
          setPayError(en ? 'Payment verification failed. Please try again.' : 'पेमेंट पडताळणी अयशस्वी झाली. कृपया पुन्हा प्रयत्न करा.')
          return
        }
        const member = addPremiumMember({
          name: premiumForm.name,
          phone: premiumForm.phone,
          email: premiumForm.email,
          taluka: premiumForm.taluka,
          district: premiumForm.district,
          amount: feeInr,
          paymentId: response.razorpay_payment_id,
        })
        if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
          window.fbq('track', 'Purchase', { value: feeInr, currency: 'INR', content_name: 'ITPL Premium Membership' })
        }
        const waMsg = en
          ? `ITPL Premium Membership Payment Confirmed!\nName: ${premiumForm.name}\nMobile: ${premiumForm.phone}\nEmail: ${premiumForm.email}\nDistrict: ${premiumForm.district}\nTaluka: ${premiumForm.taluka}\nAmount Paid: ₹${feeInr}\nPayment ID: ${response.razorpay_payment_id}`
          : `ITPL प्रीमियम सदस्यत्व पेमेंट यशस्वी!\nनाव: ${premiumForm.name}\nमोबाईल: ${premiumForm.phone}\nईमेल: ${premiumForm.email}\nजिल्हा: ${premiumForm.district}\nतालुका: ${premiumForm.taluka}\nरक्कम: ₹${feeInr}\nपेमेंट आयडी: ${response.razorpay_payment_id}`
        window.open(`https://wa.me/918055514368?text=${encodeURIComponent(waMsg)}`, '_blank', 'noopener')
        setPremiumPaid(member)
      },
      modal: {
        ondismiss: () => {
          setPayLoading(false)
          setPayError(
            en
              ? 'Payment was cancelled. Complete the Razorpay payment to become a Premium member.'
              : 'पेमेंट रद्द केले गेले. प्रीमियम सदस्य होण्यासाठी Razorpay पेमेंट पूर्ण करा.'
          )
        },
      },
    })

    rzp.on('payment.failed', (resp) => {
      setPayLoading(false)
      setPayError(resp?.error?.description || (en ? 'Payment failed. Please try again.' : 'पेमेंट अयशस्वी झाले. कृपया पुन्हा प्रयत्न करा.'))
    })

    rzp.open()
  }
  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 14 }}>
        <h3 style={{ margin: 0 }}>{en ? '✍️ Enquire for Agency' : '✍️ एजन्सीसाठी चौकशी करा'}</h3>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              border: '1px solid var(--line)',
              background: '#f3f8ff',
              color: 'var(--navy)',
              fontWeight: 800,
              fontSize: 16,
              cursor: 'pointer',
              display: 'grid',
              placeItems: 'center',
              flex: 'none',
            }}
          >
            ✕
          </button>
        )}
      </div>
      <AnimatePresence mode="wait">
              {premiumPaid ? (
                <motion.div
                  key="premium-paid"
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  style={{
                    background: 'linear-gradient(145deg, #064e3b 0%, #047857 55%, #10b981 100%)',
                    color: '#fff',
                    borderRadius: 20,
                    padding: '24px 20px',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: 34, marginBottom: 8 }}>👑</div>
                  <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 6 }}>
                    {en ? `Welcome to ITPL Premium, ${premiumPaid.name}!` : `ITPL प्रीमियममध्ये स्वागत आहे, ${premiumPaid.name}!`}
                  </div>
                  <p style={{ fontSize: 14, color: '#d1fae5', marginBottom: 12 }}>
                    {en
                      ? 'Your Razorpay payment was successful and your Premium Membership is now active.'
                      : 'तुमचे Razorpay पेमेंट यशस्वी झाले आहे आणि तुमची प्रीमियम सदस्यता सक्रिय झाली आहे.'}
                  </p>
                  <div style={{ background: 'rgba(255,255,255,0.16)', borderRadius: 12, padding: '8px 12px', fontSize: 13, marginBottom: 14 }}>
                    Payment ID: <b>{premiumPaid.paymentId}</b> • ₹{premiumPaid.amount}
                  </div>
                  <button
                    type="button"
                    className="btn y"
                    style={{ width: '100%' }}
                    onClick={() => {
                      setSubmittedEntry(null)
                      setShowPremiumForm(false)
                      setPremiumPaid(null)
                    }}
                  >
                    {en ? 'Done' : 'पूर्ण झाले'}
                  </button>
                </motion.div>
              ) : showPremiumForm ? (
                <motion.form
                  key="premium-form"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  onSubmit={handlePremiumPayment}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <strong style={{ color: 'var(--navy)', fontSize: 16 }}>
                      {en ? '⭐ Premium Membership Registration' : '⭐ प्रीमियम सदस्य नोंदणी'}
                    </strong>
                    <button
                      type="button"
                      onClick={() => setShowPremiumForm(false)}
                      style={{ border: 0, background: 'transparent', color: 'var(--blue2)', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}
                    >
                      {en ? '← Back' : '← मागे'}
                    </button>
                  </div>
                  <input placeholder={en ? 'Full Name' : 'पूर्ण नाव'} value={premiumForm.name} onChange={setPrem('name')} required />
                  <input
                    placeholder={en ? '10-Digit Mobile Number' : '10 अंकी मोबाईल नंबर'}
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    title={en ? 'Please enter a valid 10-digit mobile number' : 'कृपया 10 अंकी मोबाईल नंबर टाका'}
                    value={premiumForm.phone}
                    onChange={setPrem('phone')}
                    required
                  />
                  <input placeholder={en ? 'Email Address' : 'ईमेल पत्ता'} type="email" value={premiumForm.email} onChange={setPrem('email')} required />
                  <select value={premiumForm.district} onChange={setPrem('district')} required>
                    <option value="">{en ? 'Select District (Maharashtra)' : 'जिल्हा निवडा (महाराष्ट्र)'}</option>
                    {DISTRICT_NAMES.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                  <select value={premiumForm.taluka} onChange={setPrem('taluka')} disabled={!premiumForm.district} required>
                    <option value="">{premiumForm.district ? (en ? 'Select Taluka' : 'तालुका निवडा') : (en ? 'Select District First' : 'प्रथम जिल्हा निवडा')}</option>
                    {premTalukas.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                  {payError && (
                    <p style={{ marginBottom: 10, padding: '10px 12px', borderRadius: 10, background: '#fee2e2', color: '#991b1b', fontSize: 13.5, fontWeight: 600 }}>
                      {payError}
                    </p>
                  )}
                  <motion.button whileTap={{ scale: 0.97 }} className="btn y" type="submit" disabled={payLoading} style={{ width: '100%' }}>
                    {payLoading
                      ? (en ? 'Opening Razorpay...' : 'Razorpay उघडत आहे...')
                      : (en
                        ? `Pay ₹${loadDashboardData().settings.premiumFeeInr} INR via Razorpay →`
                        : `Razorpay ने ₹${loadDashboardData().settings.premiumFeeInr} INR भरा →`)}
                  </motion.button>
                </motion.form>
              ) : submittedEntry ? (
                <motion.div
                  key="thankyou"
                  initial={{ opacity: 0, scale: 0.94, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: -10 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    background: 'linear-gradient(145deg, #0a1f5c 0%, #0b4f82 55%, #0a8cf0 100%)',
                    color: '#fff',
                    borderRadius: 20,
                    padding: '26px 22px',
                    textAlign: 'center',
                    boxShadow: '0 20px 42px -18px rgba(10, 31, 92, 0.65)',
                  }}
                >
                  <motion.div
                    initial={{ scale: 0, rotate: -20 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 240, damping: 16, delay: 0.1 }}
                    style={{
                      width: 62,
                      height: 62,
                      margin: '0 auto 14px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #e89300, #ffd166)',
                      color: '#0a1f5c',
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: 30,
                      fontWeight: 800,
                      boxShadow: '0 10px 24px -8px rgba(232, 147, 0, 0.85)',
                    }}
                  >
                    ✓
                  </motion.div>
                  <div style={{ fontSize: 21, fontWeight: 800, color: '#ffd166', marginBottom: 6 }}>
                    🙏 धन्यवाद, {submittedEntry.name}!
                  </div>
                  <p style={{ fontSize: 15, color: '#e9f4ff', marginBottom: 14, lineHeight: 1.55 }}>
                    तुमची चौकशी यशस्वीरित्या नोंदवली गेली आहे. आमची ITPL टीम लवकरच तुमच्याशी संपर्क साधेल.
                  </p>
                  <div style={{ height: 1, background: 'rgba(255,255,255,0.2)', margin: '12px 0' }} />
                  <div style={{ fontSize: 18, fontWeight: 700, color: '#fff', marginBottom: 4 }}>
                    Thank You, {submittedEntry.name}!
                  </div>
                  <p style={{ fontSize: 14, color: '#cfe7ff', marginBottom: 16, lineHeight: 1.5 }}>
                    Your enquiry has been saved successfully. Our ITPL team will contact you shortly.
                  </p>
                  <div
                    style={{
                      display: 'inline-flex',
                      flexWrap: 'wrap',
                      justifyContent: 'center',
                      gap: 8,
                      background: 'rgba(255,255,255,0.14)',
                      border: '1px solid rgba(255,255,255,0.25)',
                      borderRadius: 12,
                      padding: '8px 14px',
                      fontSize: 13,
                      marginBottom: 18,
                    }}
                  >
                    <span>📍 {submittedEntry.taluka}, {submittedEntry.district}</span>
                    <span>•</span>
                    <span>💼 {submittedEntry.topic}</span>
                  </div>
                  <div>
                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      type="button"
                      className="btn y"
                      style={{ width: '100%', lineHeight: 1.35, padding: '12px 18px', textAlign: 'center', flexDirection: 'column', gap: 2 }}
                      onClick={() => setShowPremiumForm(true)}
                    >
                      <span>⭐ If you want to be a Premium member then click here</span>
                      <span style={{ fontSize: 12.5, fontWeight: 700, opacity: 0.9 }}>प्रीमियम सदस्य व्हायचे असल्यास येथे क्लिक करा →</span>
                    </motion.button>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={submit}
                >
                  <input placeholder={en ? 'Your Name' : 'तुमचे नाव'} value={f.name} onChange={set('name')} required autoComplete="name" />
                  <input
                    placeholder={en ? '10-Digit Mobile Number' : '10 अंकी मोबाईल नंबर'}
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    title={en ? 'Please enter a valid 10-digit mobile number' : 'कृपया 10 अंकी मोबाईल नंबर टाका'}
                    value={f.phone}
                    onChange={set('phone')}
                    required
                    autoComplete="tel"
                  />
                  <select value={f.district} onChange={set('district')} aria-label={en ? 'Maharashtra District' : 'महाराष्ट्र जिल्हा'} required>
                    <option value="">{en ? 'Select District (Maharashtra)' : 'जिल्हा निवडा (महाराष्ट्र)'}</option>
                    {DISTRICT_NAMES.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                  <select value={f.taluka} onChange={set('taluka')} aria-label={en ? 'Taluka' : 'तालुका'} disabled={!f.district} required>
                    <option value="">{f.district ? (en ? 'Select Taluka' : 'तालुका निवडा') : (en ? 'Select District First' : 'प्रथम जिल्हा निवडा')}</option>
                    {talukas.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                  {talukaStats && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      style={{
                        margin: '-4px 0 12px',
                        padding: '9px 14px',
                        borderRadius: 12,
                        background: 'linear-gradient(90deg, #eef6ff, #f7fbff)',
                        border: '1px solid #cfe4fb',
                        color: 'var(--navy)',
                        fontSize: 13.5,
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                      }}
                    >
                      <span>📍 {f.taluka}</span>
                      <span style={{ color: 'var(--blue2)' }}>
                        {talukaStats.enquiry} Enquiry {talukaStats.connected} Connected
                      </span>
                    </motion.div>
                  )}
                  <select value={f.topic} onChange={set('topic')} aria-label="Topic">
                    <option value="Authorized Taluka Agency">Authorized Taluka Agency</option>
                    <option value={en ? 'Software Products' : 'सॉफ्टवेअर प्रॉडक्ट्स'}>{en ? 'Software Products' : 'सॉफ्टवेअर प्रॉडक्ट्स'}</option>
                    <option value={en ? 'Website / Mobile App' : 'वेबसाईट / मोबाईल ॲप'}>{en ? 'Website / Mobile App' : 'वेबसाईट / मोबाईल ॲप'}</option>
                    <option value={en ? 'Internship / Training' : 'इंटर्नशिप / प्रशिक्षण'}>{en ? 'Internship / Training' : 'इंटर्नशिप / प्रशिक्षण'}</option>
                  </select>
                  {duplicateMsg && (
                    <p style={{ marginBottom: 12, padding: '10px 12px', borderRadius: 10, background: '#fee2e2', color: '#991b1b', fontSize: 13.5, fontWeight: 600 }}>
                      {duplicateMsg}
                    </p>
                  )}
                  <motion.button whileTap={{ scale: 0.97 }} className="btn b" type="submit" disabled={submitting}>
                    {submitting
                      ? (en ? 'Checking...' : 'तपासत आहे...')
                      : (en ? 'Submit Enquiry →' : 'चौकशी पाठवा →')}
                  </motion.button>
                </motion.form>
              )}
            </AnimatePresence>
    </>
  )
}

export default function Contact() {
  const { lang } = useLang()
  const en = lang === 'en'
  return (
    <section id="contact" className="contact">
      <div className="wrap">
        <Tab>{en ? 'Let’s Make Maharashtra Digital Together!' : 'चला, महाराष्ट्राला डिजिटल बनवूया!'}</Tab>
        <Reveal as="h2">JOIN THE <em>ITPL NETWORK</em></Reveal>
        <Reveal as="p" className="lead">
          {en
            ? 'Our dream is not just to sell software, but to bring digital education, digital business, and modern technology to every village in Maharashtra. We are looking for one entrepreneur in every taluka who will build their own venture, create opportunities for local youth, and contribute to the digital growth of their region.'
            : 'आमचे स्वप्न केवळ सॉफ्टवेअर विकण्याचे नाही, तर महाराष्ट्रातील प्रत्येक गावापर्यंत डिजिटल शिक्षण, डिजिटल व्यवसाय आणि आधुनिक तंत्रज्ञान पोहोचवण्याचे आहे. आम्हाला प्रत्येक तालुक्यात असा एक उद्योजक हवा आहे, जो स्वतःचा व्यवसाय उभा करेल, स्थानिक तरुणांना संधी देईल आणि आपल्या भागाच्या डिजिटल विकासामध्ये योगदान देईल.'}
        </Reveal>
        <Reveal className="tag">
          {en
            ? 'This is your opportunity to start your own software company in your taluka!'
            : 'तुमच्या तालुक्यात स्वतःची सॉफ्टवेअर कंपनी सुरू करण्याची ही संधी आहे!'}
        </Reveal>
        <div className="cg">
          <Reveal x={-50} y={0} className="cb">
            <h3>{en ? 'Your Taluka, Your Agency, Your Own Identity!' : 'तुमचा तालुका, तुमची एजन्सी, तुमची स्वतःची ओळख!'}</h3>
            <div className="cl"><em>🌐</em><div><b>Website</b><a href="https://www.itplconnect.com" target="_blank" rel="noopener noreferrer">www.itplconnect.com</a></div></div>
            <div className="cl"><em>📞</em><div><b>Phone</b>{PHONES.map((p, i) => <span key={p}><a href={`tel:+91${p}`}>{p}</a>{i < 2 ? ' | ' : ''}</span>)}</div></div>
            {BRANCHES.map(([n, a]) => <div className="cl" key={n}><em>📍</em><div><b>{n}</b>{a}</div></div>)}
          </Reveal>
          <Reveal x={50} y={0} className="cb">
            <EnquiryFormCard />
          </Reveal>
        </div>
      </div>
    </section>
  )
}

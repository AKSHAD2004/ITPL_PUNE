import { useState } from 'react'
import { motion } from 'framer-motion'
import { Reveal, Tab } from './ui'
import { BRANCHES, PHONES } from '../data'
import { useLang } from '../lang'

export default function Contact() {
  const { lang } = useLang()
  const en = lang === 'en'
  const [f, setF] = useState({ name: '', phone: '', taluka: '', topic: 'Authorized Taluka Agency' })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = (e) => {
    e.preventDefault()
    const msg = en
      ? `Hello ITPL, I would like information about "${f.topic}".\nName: ${f.name}\nMobile: ${f.phone}\nTaluka/District: ${f.taluka}`
      : `नमस्कार ITPL, मला "${f.topic}" बद्दल माहिती हवी आहे.\nनाव: ${f.name}\nमोबाईल: ${f.phone}\nतालुका/जिल्हा: ${f.taluka}`
    window.open(`https://wa.me/91${PHONES[0]}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener')
  }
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
            <h3>{en ? '✍️ Enquire for Agency' : '✍️ एजन्सीसाठी चौकशी करा'}</h3>
            <form onSubmit={submit}>
              <input placeholder={en ? 'Your Name' : 'तुमचे नाव'} value={f.name} onChange={set('name')} required autoComplete="name" />
              <input placeholder={en ? 'Mobile Number' : 'मोबाईल नंबर'} type="tel" inputMode="tel" value={f.phone} onChange={set('phone')} required autoComplete="tel" />
              <input placeholder={en ? 'Your Taluka / District' : 'तुमचा तालुका / जिल्हा'} value={f.taluka} onChange={set('taluka')} required />
              <select value={f.topic} onChange={set('topic')} aria-label="Topic">
                <option value="Authorized Taluka Agency">Authorized Taluka Agency</option>
                <option value={en ? 'Software Products' : 'सॉफ्टवेअर प्रॉडक्ट्स'}>{en ? 'Software Products' : 'सॉफ्टवेअर प्रॉडक्ट्स'}</option>
                <option value={en ? 'Website / Mobile App' : 'वेबसाईट / मोबाईल ॲप'}>{en ? 'Website / Mobile App' : 'वेबसाईट / मोबाईल ॲप'}</option>
                <option value={en ? 'Internship / Training' : 'इंटर्नशिप / प्रशिक्षण'}>{en ? 'Internship / Training' : 'इंटर्नशिप / प्रशिक्षण'}</option>
              </select>
              <motion.button whileTap={{ scale: 0.97 }} className="btn b" type="submit">{en ? 'Send on WhatsApp →' : 'WhatsApp वर पाठवा →'}</motion.button>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

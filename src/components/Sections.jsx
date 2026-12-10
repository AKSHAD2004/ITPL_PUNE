import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView } from 'framer-motion'
import { Reveal, Counter, Tab } from './ui'
import * as D from '../data'

/* ------------------------------ stats + marquee ------------------------------ */
export function Stats() {
  const words = [...D.SERVICES.map((s) => s[1]), 'Software', 'Mobile Apps', 'AI Automation', 'Education', 'Digital Marketing']
  return (
    <>
      <div className="stats">
        <div className="wrap g">
          {D.STATS.map((s, i) => (
            <Reveal key={i} delay={i * 0.1} y={50} className="stat">
              <b><Counter to={s.n} suffix={s.suffix} plain={s.plain} /></b>
              <span>{s.label}</span>
            </Reveal>
          ))}
        </div>
      </div>
      <div className="marq" aria-hidden="true">
        <div className="track">
          {[0, 1].flatMap((k) => words.map((w, i) => <span key={`${k}-${i}`}>{w}</span>))}
        </div>
      </div>
    </>
  )
}

/* ------------------------------ about ------------------------------ */
export function About() {
  return (
    <section id="about">
      <div className="wrap">
        <div className="about">
          <div>
            <Tab>1. आमच्याविषयी – About ITPL</Tab>
            <Reveal as="h2">तंत्रज्ञान प्रत्येक <em>गावापर्यंत</em></Reveal>
            <div className="items">
              {D.ABOUT.map((a, i) => (
                <Reveal key={i} x={-40} y={0} delay={i * 0.08} className="item">
                  <div className="ic">{a.icon}</div>
                  <p dangerouslySetInnerHTML={{ __html: a.html }} />
                </Reveal>
              ))}
            </div>
          </div>
          <Reveal x={50} y={0} className="photo">
            <div className="frame"><img src="img/team-coding.jpg" alt="ITPL developers at work" loading="lazy" /></div>
            <div className="badge"><b>Job Ready</b>इंटर्नशिप व इंडस्ट्री-आधारित प्रशिक्षण</div>
          </Reveal>
        </div>
        <Reveal className="quote" scale={0.95}>
          <svg viewBox="0 0 100 110" aria-hidden="true"><path fill="#fff" d="M52 4c10 6 18 6 28 4 4 10 10 14 8 28-2 16 10 22 8 34-6 6-12 6-14 16-10 4-20 14-30 20-8-6-16-4-24-10-10-8-14-16-12-28-8-8 2-18-4-26 6-12 18-14 22-26 6-6 12-12 18-12z" opacity=".95" /></svg>
          आमचा विश्वास आहे की तंत्रज्ञान हे फक्त मोठ्या शहरांपुरते मर्यादित न राहता महाराष्ट्रातील प्रत्येक गावापर्यंत पोहोचले पाहिजे.
        </Reveal>
      </div>
    </section>
  )
}

/* ------------------------------ vision / mission ------------------------------ */
export function VisionMission() {
  return (
    <section className="on-dark">
      <div className="wrap">
        <div className="center">
          <Tab>2 &amp; 3 · Vision &amp; Mission</Tab>
          <Reveal as="h2">आमचे <em>व्हिजन</em> आणि मिशन</Reveal>
        </div>
        <div className="vm">
          <Reveal x={-50} y={0} className="vis">
            <span style={{ fontSize: 44 }}>👁️</span>
            <h3>2. आमचे व्हिजन – Our Vision</h3>
            <p>महाराष्ट्रातील प्रत्येक तालुका आणि प्रत्येक गावाला डिजिटल तंत्रज्ञानाशी जोडून शिक्षण, व्यवसाय आणि रोजगाराच्या नव्या संधी निर्माण करणे.</p>
          </Reveal>
          <Reveal x={50} y={0} className="mis">
            <h3>🚀 3. आमचे मिशन – Our Mission</h3>
            <ul>{D.MISSION.map((m, i) => <li key={i}>{m}</li>)}</ul>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------ achievements ------------------------------ */
export function Achievements() {
  return (
    <section>
      <div className="wrap">
        <div className="center">
          <Tab>4. आमचा आजपर्यंतचा प्रवास – Our Achievements</Tab>
          <Reveal as="h2">ITPL च्या प्रवासातील <em>महत्त्वाचे टप्पे</em></Reveal>
        </div>
        <div className="tl">
          {D.ACHIEVEMENTS.map(([h, t], i) => (
            <div className="ti" key={i}>
              <Reveal x={i % 2 ? 50 : -50} y={0} className="tc"><b>{h}</b>{t}</Reveal>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------ services ------------------------------ */
export function Services() {
  return (
    <section id="services" style={{ background: '#e8f1fc' }}>
      <div className="wrap">
        <div className="center">
          <Tab>5. आमच्या प्रमुख सेवा – Our Services</Tab>
          <Reveal as="h2">विविध व्यवसाय आणि संस्थांच्या <em>गरजेनुसार</em></Reveal>
          <Reveal as="p" className="lead"><b>ITPL</b> विविध व्यवसाय आणि संस्थांच्या गरजेनुसार खालील सेवा उपलब्ध करून देते.</Reveal>
        </div>
        <div className="sv">
          {D.SERVICES.map(([ic, h, list], i) => (
            <Reveal key={h} delay={(i % 3) * 0.1} y={50} className="svc">
              <h3><span>{ic}</span>{h}</h3>
              <ul>{list.map((x) => <li key={x}>{x}</li>)}</ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------ products ------------------------------ */
export function Products() {
  const [cat, setCat] = useState('All')
  const list = useMemo(() => D.PRODUCTS.map((p, i) => ({ p, i })).filter((o) => cat === 'All' || o.p[0] === cat), [cat])
  return (
    <section id="products">
      <div className="wrap">
        <div className="center">
          <Tab>6. आमचे सॉफ्टवेअर प्रॉडक्ट्स – 40+ Digital Products</Tab>
          <Reveal as="h2"><b>ITPL</b> केवळ सर्व्हिस नाही – <em>Product-Based</em> Software Company</Reveal>
          <Reveal as="p" className="lead">आमच्या प्रॉडक्ट्सच्या माध्यमातून शिक्षण, व्यवसाय, सामाजिक सुविधा, व्यवस्थापन आणि विविध क्षेत्रांतील समस्या सोडवण्यासाठी डिजिटल सोल्यूशन्स उपलब्ध करून दिली जातात.</Reveal>
          <Reveal className="pn">आमच्या कंपनीच्या एकूण महसुलात 85% योगदान देणारी प्रमुख उत्पादने आणि सेवा</Reveal>
        </div>
        <div className="filters" role="tablist">
          {['All', ...D.CATS].map((c) => (
            <button key={c} role="tab" aria-selected={cat === c} className={`fb ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>
              {c === 'All' ? `सर्व · All (${D.PRODUCTS.length})` : c}
            </button>
          ))}
        </div>
        <motion.div layout className="pg">
          <AnimatePresence mode="popLayout">
            {list.map(({ p, i }) => (
              <motion.article layout key={p[2] + i} className="pc" initial={{ opacity: 0, scale: 0.85, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.85 }} transition={{ duration: 0.35 }} whileHover={{ rotate: -0.8 }}>
                <span className="no">{String(i + 1).padStart(2, '0')}</span>
                <div className="em">{p[1]}</div>
                <h4>{p[2]}</h4>
                <p>{p[3]}</p>
                <span className="ct">{p[0]}</span>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
        <Reveal className="one" scale={0.94}>
          <h3>ONE COMPANY.<br /><span>40+ DIGITAL SOLUTIONS.</span></h3>
          <p>एकाच कंपनीच्या माध्यमातून अनेक व्यवसाय संधी!</p>
        </Reveal>
      </div>
    </section>
  )
}

/* ------------------------------ future vision ------------------------------ */
export function Future() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const [lit, setLit] = useState(0)
  const you = useMemo(() => Math.floor(Math.random() * 358), [])
  useEffect(() => {
    if (!inView) return
    let n = 0
    const id = setInterval(() => { n += 4; setLit(n); if (n >= 358) clearInterval(id) }, 22)
    return () => clearInterval(id)
  }, [inView])
  return (
    <section id="future" className="on-dark">
      <div className="wrap fut">
        <div>
          <Tab>आमची पुढील वाटचाल – Our Future Vision</Tab>
          <Reveal as="h2">आज महाराष्ट्रामध्ये <em>358 तालुके</em> आणि सुमारे 44,000 गावे आहेत.</Reveal>
          <Reveal as="p" className="lead">या प्रत्येक तालुक्यात आणि गावामध्ये डिजिटल तंत्रज्ञान पोहोचवण्याचे मोठे ध्येय ITPL ने निश्चित केले आहे.</Reveal>
          <div className="nums">
            <Reveal><b><Counter to={358} /></b><span>तालुके</span></Reveal>
            <Reveal delay={0.1}><b><Counter to={44000} suffix="+" /></b><span>गावे</span></Reveal>
          </div>
          <Reveal as="h3" style={{ marginTop: 18 }}>आमचे पुढील उद्दिष्ट:</Reveal>
          <ul className="goals">{D.FUTURE_GOALS.map((g, i) => <Reveal as="li" key={i} x={-30} y={0} delay={i * 0.06}>{g}</Reveal>)}</ul>
        </div>
        <div ref={ref}>
          <div className="dots" role="img" aria-label="358 talukas of Maharashtra">
            {[...Array(358)].map((_, i) => <i key={i} className={i === you && lit > you ? 'you' : i < lit ? 'on' : ''} />)}
          </div>
          <p className="cap2">प्रत्येक ठिपका = एक तालुका · <span style={{ color: 'var(--yellow)' }}>●</span> तुमचा तालुका?</p>
          <Reveal className="callout">हे ध्येय पूर्ण करण्यासाठी आम्हाला महाराष्ट्रातील उद्योजक, व्यावसायिक आणि तरुणांची साथ हवी आहे.</Reveal>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------ agency ------------------------------ */
export function Agency() {
  return (
    <>
      <section id="agency">
        <div className="wrap center">
          <Tab>ITPL Authorized Taluka Agency म्हणजे काय?</Tab>
          <Reveal className="big">तुमचा तालुका – <em>तुमची एजन्सी</em> – तुमचा व्यवसाय!</Reveal>
          <Reveal as="p" className="lead">आता <b style={{ color: 'var(--blue)' }}>ITPL</b> आपल्या व्यवसायाचा विस्तार महाराष्ट्रातील प्रत्येक तालुक्यात करण्यासाठी <b style={{ color: 'var(--blue)' }}>Authorized Taluka Agency Network</b> सुरू करत आहे. या माध्यमातून तुम्हाला तुमच्या स्वतःच्या तालुक्यात ITPL ची अधिकृत एजन्सी सुरू करून सॉफ्टवेअर आणि डिजिटल टेक्नॉलॉजी क्षेत्रात स्वतःचा व्यवसाय उभारण्याची संधी मिळणार आहे.</Reveal>
          <Reveal as="p" className="lead" style={{ marginTop: 12 }}>तुम्हाला शून्यापासून सॉफ्टवेअर कंपनी उभी करण्याची गरज नाही. ITPL चे ब्रँडिंग, तयार सॉफ्टवेअर प्रॉडक्ट्स, टेक्नॉलॉजी, प्रशिक्षण आणि कंपनीचे सहकार्य यांच्या माध्यमातून तुम्ही स्वतःच्या तालुक्यात डिजिटल व्यवसाय सुरू करू शकता.</Reveal>
          <Reveal className="flow">
            <div className="f">ITPL Brand</div><s>+</s><div>Ready Products</div><s>+</s><div className="f">Technology</div><s>+</s><div>Training</div><s>→</s><div className="f">Your Taluka</div>
          </Reveal>
          <div className="imgstrip">
            {['handshake-building', 'team-marketing', 'handshake-laptop'].map((n, i) => (
              <Reveal key={n} delay={i * 0.12} y={50}><img src={`img/${n}.jpg`} alt="" loading="lazy" /></Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="on-dark">
        <div className="wrap center">
          <Tab>एजन्सी पार्टनरची प्रमुख जबाबदारी</Tab>
          <Reveal as="h2">ITPL एजन्सी पार्टनर म्हणून तुमची भूमिका <em>तुमच्या तालुक्यात कंपनीच्या व्यवसायाचा विस्तार</em> करणे ही असेल.</Reveal>
          <p className="lead" style={{ marginTop: 10 }}>तुमच्या प्रमुख जबाबदाऱ्या:</p>
          <div className="resp">
            {D.RESPONSIBILITIES.map((r, i) => (
              <Reveal key={i} className="rsp" delay={(i % 2) * 0.08} y={30}><em>{i + 1}</em>{r}</Reveal>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="center">
            <Tab>ITPL कडून एजन्सी पार्टनरला मिळणारे सहकार्य</Tab>
            <Reveal as="h2">तांत्रिक आणि व्यावसायिक <em>सहकार्य</em></Reveal>
            <Reveal as="p" className="lead">एजन्सी यशस्वी करण्यासाठी ITPL कडून तांत्रिक आणि व्यावसायिक सहकार्य उपलब्ध करून देण्याचे उद्दिष्ट आहे.</Reveal>
          </div>
          <div className="sup">
            {D.SUPPORT.map(([ic, h, l], i) => (
              <Reveal key={h} className="svc" delay={i * 0.1} y={50}>
                <h3><span>{ic}</span>{h}</h3>
                <ul>{l.map((x) => <li key={x}>{x}</li>)}</ul>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section style={{ background: '#e8f1fc' }}>
        <div className="wrap">
          <div className="center">
            <Tab>एजन्सी व्यवसायाची संधी – Business Opportunity</Tab>
            <Reveal as="h2">आज प्रत्येक व्यवसायाला <em>डिजिटल तंत्रज्ञानाची</em> गरज आहे.</Reveal>
            <Reveal as="p" className="lead">शाळा, कॉलेज, हॉस्पिटल, दुकाने, हॉटेल्स, मॅन्युफॅक्चरिंग युनिट्स, रिअल इस्टेट व्यवसाय, सोसायटी आणि लहान-मोठ्या व्यावसायिक संस्थांना सॉफ्टवेअर आणि डिजिटल सेवा आवश्यक आहेत. यामुळे ITPL एजन्सी पार्टनरला आपल्या तालुक्यात अनेक वेगवेगळ्या ग्राहक वर्गांसोबत काम करण्याची संधी मिळू शकते.</Reveal>
          </div>
          <div className="opp">
            {D.OPPORTUNITY.map(([ic, t], i) => <Reveal key={t} delay={i * 0.08} y={40}><div><span>{ic}</span>{t}</div></Reveal>)}
          </div>
          <Reveal className="ybar">एक एजन्सी – अनेक उत्पादने – अनेक ग्राहक वर्ग – व्यवसायाच्या अनेक संधी!</Reveal>
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="center">
            <Tab>एजन्सी गुंतवणूक आणि व्यवसाय मॉडेल</Tab>
            <Reveal as="h2">ITPL Authorized Taluka Agency साठी <em>प्रस्तावित व्यवसाय मॉडेल</em></Reveal>
          </div>
          <div className="inv">
            <Reveal x={-50} y={0} className="price"><small>Agency Investment</small><b>₹6,00,000 <em>+ GST</em></b><p>Authorized Taluka Agency · एक निश्चित तालुका</p></Reveal>
            <Reveal x={50} y={0} className="tbl">{D.MODEL.map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}</Reveal>
          </div>
          <Reveal className="warn"><b>महत्त्वाचे:</b> एजन्सी गुंतवणूक, अधिकार, कराराचा कालावधी, मार्जिन, कमिशन, सेवा शुल्क, लक्ष्य आणि इतर व्यावसायिक अटी या स्वतंत्र अधिकृत करारामध्ये स्पष्ट केल्या जातील.</Reveal>
        </div>
      </section>

      <section style={{ background: '#e8f1fc' }}>
        <div className="wrap">
          <div className="center">
            <Tab>कोण बनू शकतो ITPL Agency Partner?</Tab>
            <Reveal as="h2">आम्ही अशा व्यक्तींच्या <em>शोधात</em> आहोत</Reveal>
            <Reveal as="p" className="lead">ज्यांना स्वतःचा व्यवसाय सुरू करायचा आहे आणि डिजिटल तंत्रज्ञान क्षेत्रात काम करण्याची इच्छा आहे.</Reveal>
          </div>
          <div className="who">
            {D.WHO.map(([ic, t], i) => <Reveal key={t} className="wh2" delay={(i % 4) * 0.07} y={40}><span>{ic}</span>{t}</Reveal>)}
          </div>
          <Reveal className="ybar" style={{ marginTop: 22 }}>सॉफ्टवेअर डेव्हलपमेंटचे तांत्रिक ज्ञान असणे अनिवार्य नाही. मात्र व्यवसाय विकास, ग्राहकांशी संवाद आणि टीम मॅनेजमेंट करण्याची क्षमता महत्त्वाची आहे.</Reveal>
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="center">
            <Tab>आमच्यासोबत का जोडावे?</Tab>
            <Reveal as="h2">ITPL सोबत <em>का जोडावे</em>?</Reveal>
          </div>
          <div className="why">{D.WHY.map((w, i) => <Reveal key={i} className="wy" delay={(i % 4) * 0.06} y={30}>{w}</Reveal>)}</div>
        </div>
      </section>
    </>
  )
}

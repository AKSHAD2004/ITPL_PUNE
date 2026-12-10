import { PHONES } from '../data'

export default function Footer() {
  return (
    <>
      <footer>
        <div className="wrap">
          <div className="brand"><img src="logo.png" alt="ITPL" /></div>
          <p className="it">Let's Connect Every Village with Technology!</p>
          <p style={{ marginTop: 10 }}>GSTIN: 27AAECI1576L2Z7 &nbsp;|&nbsp; CIN: U72200PN2016PTC164525</p>
        </div>
      </footer>
      <a className="fab" href={`https://wa.me/91${PHONES[0]}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">💬</a>
      <div className="mbar">
        <a className="btn b" href={`tel:+91${PHONES[0]}`}>📞 Call Now</a>
        <a className="btn y" href="#contact">Join Network →</a>
      </div>
    </>
  )
}

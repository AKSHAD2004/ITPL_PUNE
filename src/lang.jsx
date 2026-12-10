import { createContext, useContext, useEffect, useState } from 'react'

const LangContext = createContext({ lang: 'mr', setLang: () => {} })

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('itpl_lang') === 'en' ? 'en' : 'mr'
    } catch {
      return 'mr'
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('itpl_lang', lang)
    } catch {}
    document.documentElement.lang = lang
    document.title =
      lang === 'en'
        ? 'ITPL – Progressing Through Digital Technology!'
        : 'ITPL – डिजिटल तंत्रज्ञानातून प्रगतीकडे वाटचाल!'
  }, [lang])

  return (
    <LangContext.Provider value={{ lang, setLang }}>
      {children}
    </LangContext.Provider>
  )
}

export function useLang() {
  return useContext(LangContext)
}

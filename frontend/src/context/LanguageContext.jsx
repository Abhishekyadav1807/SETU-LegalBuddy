import React, { createContext, useState, useContext, useEffect } from 'react'
import { getLanguage as getStoredLanguage, setLanguage as setStoredLanguage } from '../i18n/i18n'

const LanguageContext = createContext()

export const useLanguage = () => {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider')
  }
  return context
}

export const LanguageProvider = ({ children }) => {
  const [language, setLanguageState] = useState(getStoredLanguage())

  const setLanguage = (lang) => {
    setStoredLanguage(lang)
    setLanguageState(lang)
  }

  useEffect(() => {
    const handleLanguageChange = () => {
      setLanguageState(getStoredLanguage())
    }

    window.addEventListener('languagechange', handleLanguageChange)
    return () => window.removeEventListener('languagechange', handleLanguageChange)
  }, [])

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  )
}



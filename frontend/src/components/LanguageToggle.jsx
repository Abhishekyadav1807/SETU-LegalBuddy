import React, { useState, useEffect } from 'react'
import { getLanguage, setLanguage, t } from '../i18n/i18n'

const LanguageToggle = () => {
  const [currentLang, setCurrentLang] = useState(getLanguage())

  useEffect(() => {
    const handleLanguageChange = () => {
      setCurrentLang(getLanguage())
    }

    window.addEventListener('languagechange', handleLanguageChange)
    return () => window.removeEventListener('languagechange', handleLanguageChange)
  }, [])

  const toggleLanguage = () => {
    const newLang = currentLang === 'en' ? 'hi' : 'en'
    setLanguage(newLang)
    setCurrentLang(newLang)
  }

  return (
    <button
      onClick={toggleLanguage}
      className="px-3 py-1 text-sm font-medium text-gray-700 hover:text-primary-600 transition-colors border border-gray-300 rounded-lg hover:border-primary-500"
      aria-label="Toggle language"
    >
      {currentLang === 'en' ? 'हिंदी' : 'English'}
    </button>
  )
}

export default LanguageToggle


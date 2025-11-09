import React from 'react'
import { useLanguage } from '../context/LanguageContext'

const LanguageToggle = () => {
  const { language, setLanguage } = useLanguage()

  const toggleLanguage = (e) => {
    e.preventDefault()
    e.stopPropagation()
    const newLang = language === 'en' ? 'hi' : 'en'
    setLanguage(newLang)
  }

  return (
    <button
      onClick={toggleLanguage}
      className="px-3 py-1 text-sm font-medium text-gray-700 hover:text-primary-600 transition-colors border border-gray-300 rounded-lg hover:border-primary-500"
      aria-label="Toggle language"
      type="button"
    >
      {language === 'en' ? 'हिंदी' : 'English'}
    </button>
  )
}

export default LanguageToggle


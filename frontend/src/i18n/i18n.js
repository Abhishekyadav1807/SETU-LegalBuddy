import en from './en.json'
import hi from './hi.json'
import mr from './mr.json'
import bh from './bh.json'
import ta from './ta.json'

const translations = { en, hi, mr, bh, ta }

let currentLanguage = localStorage.getItem('language') || 'en'

export const setLanguage = (lang) => {
  if (translations[lang]) {
    currentLanguage = lang
    localStorage.setItem('language', lang)
    window.dispatchEvent(new Event('languagechange'))
  }
}

export const getLanguage = () => currentLanguage

export const t = (key, params = {}, lang = null) => {
  const language = lang || currentLanguage
  const keys = key.split('.')
  let value = translations[language]
  
  for (const k of keys) {
    if (value && value[k]) {
      value = value[k]
    } else {
      // Fallback to English if translation not found
      value = translations.en
      for (const k2 of keys) {
        if (value && value[k2]) {
          value = value[k2]
        } else {
          return key
        }
      }
      break
    }
  }
  
  // Replace params in string
  if (typeof value === 'string' && params) {
    return value.replace(/\{(\w+)\}/g, (match, key) => {
      return params[key] || match
    })
  }
  
  return typeof value === 'string' ? value : key
}

export default { t, setLanguage, getLanguage }


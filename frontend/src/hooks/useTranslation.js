import { useLanguage } from '../context/LanguageContext'
import { t as translate } from '../i18n/i18n'

export const useTranslation = () => {
  const { language } = useLanguage()

  const t = (key, params = {}) => {
    return translate(key, params, language)
  }

  return { t, language }
}



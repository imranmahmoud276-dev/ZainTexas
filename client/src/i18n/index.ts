import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import am from './locales/am.json'
import en from './locales/en.json'

export type AppLanguage = 'en' | 'am'

const LANG_KEY = 'zain_texas_lang'

function getInitialLanguage(): AppLanguage {
  const saved = localStorage.getItem(LANG_KEY)
  return saved === 'am' ? 'am' : 'en'
}

export function setAppLanguage(lang: AppLanguage): void {
  localStorage.setItem(LANG_KEY, lang)
  void i18n.changeLanguage(lang)
}

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    am: { translation: am },
  },
  lng: getInitialLanguage(),
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
})

export default i18n

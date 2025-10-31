import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import * as Localization from 'expo-localization'
import { storage } from './storage'

import en from '../locales/en.json'
import pl from '../locales/pl.json'
import zh from '../locales/zh.json'

// Expo Localization v17: use getLocales()
const locales = Localization.getLocales?.() ?? []
const deviceLanguage = (locales[0]?.languageCode as string | undefined) ?? 'en'

i18n.use(initReactI18next).init({
  compatibilityJSON: 'v4',
  resources: {
    en: { translation: en },
    pl: { translation: pl },
    zh: { translation: zh },
  },
  lng: deviceLanguage,
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
})

storage.getLanguage().then((savedLanguage) => {
  if (savedLanguage) {
    i18n.changeLanguage(savedLanguage)
  }
})

export default i18n
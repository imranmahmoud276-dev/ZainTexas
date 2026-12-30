import { createContext, useContext } from 'react'

/**
 * EN / አማ toggle for the public site only. When Imran's i18n (client/src/i18n)
 * is ready, replace this with the shared language setting.
 */
export type Locale = 'EN' | 'AM'

export const LocaleContext = createContext<{ locale: Locale; setLocale: (l: Locale) => void }>({
  locale: 'EN',
  setLocale: () => {},
})

export const useLocale = () => useContext(LocaleContext)

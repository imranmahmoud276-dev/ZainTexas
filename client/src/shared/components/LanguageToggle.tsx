import { useTranslation } from 'react-i18next'
import { setAppLanguage, type AppLanguage } from '../../i18n'

export default function LanguageToggle() {
  const { i18n } = useTranslation()
  const current: AppLanguage = i18n.language === 'am' ? 'am' : 'en'

  return (
    <div className="inline-flex items-center rounded-lg border border-[#c9a15a] bg-[#fffaf0] p-0.5 text-xs font-semibold">
      <button
        type="button"
        onClick={() => setAppLanguage('en')}
        className={`rounded-md px-2 py-1 transition ${
          current === 'en' ? 'bg-[#4a2c1d] text-[#fffaf0]' : 'text-[#4a2c1d]'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setAppLanguage('am')}
        className={`rounded-md px-2 py-1 transition ${
          current === 'am' ? 'bg-[#4a2c1d] text-[#fffaf0]' : 'text-[#4a2c1d]'
        }`}
      >
        አማ
      </button>
    </div>
  )
}

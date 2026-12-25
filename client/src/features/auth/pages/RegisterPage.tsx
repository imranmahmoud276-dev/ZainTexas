import axios from 'axios'
import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import LanguageToggle from '../../../shared/components/LanguageToggle'
import PasswordInput from '../../../shared/components/PasswordInput'
import { registerEmployeeRequest } from '../api/authApi'

export default function RegisterPage() {
  const { t } = useTranslation()
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')

    if (name.trim().length < 2) {
      setError('Please enter your full name.')
      return
    }
    if (username.trim().length < 3 || /\s/.test(username.trim())) {
      setError('Username must be at least 3 characters with no spaces.')
      return
    }
    if (password.length < 4) {
      setError('Password must be at least 4 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      await registerEmployeeRequest({
        name: name.trim(),
        username: username.trim().toLowerCase(),
        phone: phone.trim() || undefined,
        password,
      })
      setSubmitted(true)
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.data?.error) {
        setError(String(err.response.data.error))
      } else {
        setError('Could not create account. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f6efe2] p-4 text-[#2b1a12]">
        <div className="w-full max-w-sm rounded-2xl border border-[#e3d2b4] bg-[#fffaf0] p-7 text-center shadow-sm">
          <h1 className="text-xl font-bold text-[#2b1a12]">{t('auth.accountCreated')}</h1>
          <p className="mt-2 text-sm text-[#4a2c1d]/80">{t('auth.waitingApproval')}</p>
          <Link
            to="/login"
            className="mt-6 inline-block w-full rounded-xl bg-[#4a2c1d] py-3 text-sm font-semibold text-[#fffaf0] transition hover:bg-[#3a2115]"
          >
            {t('auth.goToSignIn')}
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f6efe2] p-4 text-[#2b1a12]">
      <div className="w-full max-w-sm rounded-2xl border border-[#e3d2b4] bg-[#fffaf0] p-7 shadow-sm">
        <div className="mb-4 flex justify-end">
          <LanguageToggle />
        </div>

        <div className="mb-6 text-center">
          <p className="text-xs font-semibold tracking-widest text-[#8c5a2b] uppercase">{t('common.brand')}</p>
          <h1 className="mt-1.5 text-2xl font-bold">{t('auth.createEmployee')}</h1>
          <p className="mt-1 text-xs text-[#4a2c1d]/70">{t('auth.approvalNote')}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="reg-name" className="mb-1 block text-sm font-medium">
              {t('auth.fullName')}
            </label>
            <input
              id="reg-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Abebe Kebede"
              className="w-full rounded-xl border border-[#c9a15a] bg-white px-4 py-2.5 text-base outline-none focus:border-[#4a2c1d]"
            />
          </div>

          <div>
            <label htmlFor="reg-username" className="mb-1 block text-sm font-medium">
              {t('auth.username')}
            </label>
            <input
              id="reg-username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. abebe"
              className="w-full rounded-xl border border-[#c9a15a] bg-white px-4 py-2.5 text-base outline-none focus:border-[#4a2c1d]"
            />
          </div>

          <div>
            <label htmlFor="reg-phone" className="mb-1 block text-sm font-medium">
              {t('auth.phoneOptional')}
            </label>
            <input
              id="reg-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0911223344"
              className="w-full rounded-xl border border-[#c9a15a] bg-white px-4 py-2.5 text-base outline-none focus:border-[#4a2c1d]"
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="mb-1 block text-sm font-medium">
              {t('auth.password')}
            </label>
            <PasswordInput
              id="reg-password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('auth.min4Chars')}
            />
          </div>

          <div>
            <label htmlFor="reg-confirm" className="mb-1 block text-sm font-medium">
              {t('auth.confirmPassword')}
            </label>
            <PasswordInput
              id="reg-confirm"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder={t('auth.reenterPassword')}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#4a2c1d] py-3 text-base font-semibold text-[#fffaf0] transition hover:bg-[#3a2115] disabled:opacity-60"
          >
            {submitting ? t('auth.creating') : t('auth.createAccount')}
          </button>
        </form>

        <div className="mt-5 text-center text-sm">
          <Link to="/login" className="font-medium text-[#8c5a2b] underline">
            {t('auth.signIn')}
          </Link>
        </div>
      </div>
    </main>
  )
}

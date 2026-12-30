import axios from 'axios'
import { useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import LanguageToggle from '../../../shared/components/LanguageToggle'
import PasswordInput from '../../../shared/components/PasswordInput'
import { fetchSetupStatus } from '../api/authApi'
import { useAuth } from '../useAuth'

export default function SetupOwnerPage() {
  const { t } = useTranslation()
  const { user, setupOwner } = useAuth()
  const navigate = useNavigate()
  const [hasOwner, setHasOwner] = useState<boolean | null>(null)
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetchSetupStatus()
      .then((res) => !cancelled && setHasOwner(res.hasOwner))
      .catch(() => !cancelled && setHasOwner(true))
    return () => {
      cancelled = true
    }
  }, [])

  if (user) return <Navigate to="/app" replace />
  if (hasOwner === null) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f6efe2] p-4 text-sm text-[#4a2c1d]">
        {t('common.loading')}
      </main>
    )
  }
  if (hasOwner) return <Navigate to="/login" replace />

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (name.trim().length < 2) {
      setError('Full name is required.')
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

    setSubmitting(true)
    try {
      await setupOwner({
        name: name.trim(),
        username: username.trim().toLowerCase(),
        phone: phone.trim() || undefined,
        password,
      })
      navigate('/app', { replace: true })
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.data?.error) {
        setError(String(err.response.data.error))
      } else {
        setError('Could not create Owner account.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f6efe2] p-4 text-[#2b1a12]">
      <div className="w-full max-w-sm rounded-2xl border border-[#e3d2b4] bg-[#fffaf0] p-7 shadow-sm">
        <div className="mb-4 flex justify-end">
          <LanguageToggle />
        </div>

        <div className="mb-6 text-center">
          <p className="text-xs font-semibold tracking-widest text-[#8c5a2b] uppercase">{t('common.brand')}</p>
          <h1 className="mt-1.5 text-2xl font-bold">{t('auth.createOwner')}</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="owner-name" className="mb-1 block text-sm font-medium">
              {t('auth.fullName')}
            </label>
            <input
              id="owner-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[#c9a15a] bg-white px-4 py-2.5 text-base outline-none focus:border-[#4a2c1d]"
            />
          </div>

          <div>
            <label htmlFor="owner-username" className="mb-1 block text-sm font-medium">
              {t('auth.username')}
            </label>
            <input
              id="owner-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-xl border border-[#c9a15a] bg-white px-4 py-2.5 text-base outline-none focus:border-[#4a2c1d]"
            />
          </div>

          <div>
            <label htmlFor="owner-phone" className="mb-1 block text-sm font-medium">
              {t('auth.phoneOptional')}
            </label>
            <input
              id="owner-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-[#c9a15a] bg-white px-4 py-2.5 text-base outline-none focus:border-[#4a2c1d]"
            />
          </div>

          <div>
            <label htmlFor="owner-password" className="mb-1 block text-sm font-medium">
              {t('auth.password')}
            </label>
            <PasswordInput
              id="owner-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('auth.min4Chars')}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#4a2c1d] py-3 text-base font-semibold text-[#fffaf0] transition hover:bg-[#3a2115] disabled:opacity-60"
          >
            {submitting ? t('auth.creating') : t('auth.createOwner')}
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

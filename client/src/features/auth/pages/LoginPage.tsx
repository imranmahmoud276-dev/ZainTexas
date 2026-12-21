import axios from 'axios'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { fetchSetupStatus } from '../api/authApi'
import { useAuth } from '../useAuth'

export default function LoginPage() {
  const { user, loading, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from || '/app'

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [hasOwner, setHasOwner] = useState(true)

  useEffect(() => {
    let cancelled = false
    fetchSetupStatus()
      .then((res) => !cancelled && setHasOwner(res.hasOwner))
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  if (!loading && user) {
    return <Navigate to={from} replace />
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!identifier.trim() || !password) {
      setError('Enter your username or phone and password.')
      return
    }
    setSubmitting(true)
    try {
      await login(identifier.trim(), password)
      navigate(from, { replace: true })
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.data?.error) {
        setError(String(err.response.data.error))
      } else {
        setError('Could not sign in. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f6efe2] p-4 text-[#2b1a12]">
      <div className="w-full max-w-sm rounded-2xl border border-[#e3d2b4] bg-[#fffaf0] p-7 shadow-sm">
        <div className="mb-6 text-center">
          <p className="text-xs font-semibold tracking-widest text-[#8c5a2b] uppercase">
            Texas Coffee &amp; Dairy Lounge
          </p>
          <h1 className="mt-1.5 text-2xl font-bold">Sign In</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="login-identifier" className="mb-1 block text-sm font-medium">
              Username or Phone
            </label>
            <input
              id="login-identifier"
              type="text"
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Username or phone"
              className="w-full rounded-xl border border-[#c9a15a] bg-white px-4 py-2.5 text-base outline-none focus:border-[#4a2c1d]"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="mb-1 block text-sm font-medium">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full rounded-xl border border-[#c9a15a] bg-white px-4 py-2.5 text-base outline-none focus:border-[#4a2c1d]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#4a2c1d] py-3 text-base font-semibold text-[#fffaf0] transition hover:bg-[#3a2115] disabled:opacity-60"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-5 space-y-2 text-center text-sm">
          <p>
            <Link to="/register" className="font-medium text-[#8c5a2b] underline">
              Create Employee Account
            </Link>
          </p>
          {!hasOwner && (
            <p>
              <Link to="/setup" className="font-medium text-[#4a2c1d] underline">
                Create Owner Account
              </Link>
            </p>
          )}
          <p>
            <Link to="/" className="text-[#4a2c1d]/70 underline">
              Back to website
            </Link>
          </p>
        </div>
      </div>
    </main>
  )
}

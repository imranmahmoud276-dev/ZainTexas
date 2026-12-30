import axios from 'axios'
import { useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import PasswordInput from '../../../shared/components/PasswordInput'
import { useAuth } from '../../auth'
import { fetchEmployees, resetEmployeePassword, updateEmployeeStatus } from '../api/employeesApi'
import type { EmployeeRow } from '../types/employee.types'

export default function EmployeesPage() {
  const { t } = useTranslation()
  const { user: me } = useAuth()
  const [users, setUsers] = useState<EmployeeRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState('')
  const [resetTarget, setResetTarget] = useState<EmployeeRow | null>(null)
  const [newPassword, setNewPassword] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    let cancelled = false
    fetchEmployees()
      .then((list) => !cancelled && setUsers(list))
      .catch(() => !cancelled && setError('Could not load staff accounts.'))
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [])

  const pending = users.filter((u) => u.status === 'PENDING')
  const staff = users.filter((u) => u.status !== 'PENDING')

  async function handleStatus(target: EmployeeRow, status: 'ACTIVE' | 'DISABLED') {
    setError('')
    setMessage('')
    setBusyId(target.id)
    try {
      const updated = await updateEmployeeStatus(target.id, status)
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)))
      setMessage(status === 'ACTIVE' ? `${updated.name} approved.` : `${updated.name} disabled.`)
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.data?.error) {
        setError(String(err.response.data.error))
      } else {
        setError('Action failed.')
      }
    } finally {
      setBusyId('')
    }
  }

  async function handleResetSubmit(e: FormEvent) {
    e.preventDefault()
    if (!resetTarget) return
    setError('')
    setMessage('')
    if (newPassword.length < 4) {
      setError('Password must be at least 4 characters.')
      return
    }
    setBusyId(resetTarget.id)
    try {
      await resetEmployeePassword(resetTarget.id, newPassword)
      setMessage(`Password reset for ${resetTarget.name}.`)
      setResetTarget(null)
      setNewPassword('')
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.data?.error) {
        setError(String(err.response.data.error))
      } else {
        setError('Could not reset password.')
      }
    } finally {
      setBusyId('')
    }
  }

  if (loading) {
    return <p className="text-sm text-[#4a2c1d]/80">{t('employees.loading')}</p>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t('employees.title')}</h1>
        <p className="mt-1 text-sm text-[#4a2c1d]/75">{t('employees.subtitle')}</p>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {message && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          {message}
        </div>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{t('employees.pendingApproval', { count: pending.length })}</h2>
        {pending.length === 0 ? (
          <div className="rounded-2xl border border-[#e3d2b4] bg-[#fffaf0] p-4 text-sm text-[#4a2c1d]/70">
            {t('employees.noPending')}
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {pending.map((u) => (
              <div
                key={u.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-[#c9a15a] bg-[#fffaf0] p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold">{u.name}</h3>
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                      PENDING
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#4a2c1d]/80">
                    @{u.username} {u.phone ? `· ${u.phone}` : ''}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={busyId === u.id}
                    onClick={() => handleStatus(u, 'ACTIVE')}
                    className="flex-1 rounded-xl bg-[#4a2c1d] py-2 text-sm font-semibold text-[#fffaf0] disabled:opacity-60"
                  >
                    {t('employees.approve')}
                  </button>
                  <button
                    type="button"
                    disabled={busyId === u.id}
                    onClick={() => handleStatus(u, 'DISABLED')}
                    className="rounded-xl border border-red-300 px-3 py-2 text-sm font-medium text-red-700 disabled:opacity-60"
                  >
                    {t('employees.reject')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{t('employees.allStaff', { count: staff.length })}</h2>
        <div className="divide-y divide-[#eadcc3] rounded-2xl border border-[#e3d2b4] bg-[#fffaf0]">
          {staff.map((u) => (
            <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{u.name}</span>
                  <span className="rounded-full bg-[#eadcc3] px-2 py-0.5 text-xs font-semibold text-[#4a2c1d]">
                    {u.role}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      u.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-700'
                    }`}
                  >
                    {u.status}
                  </span>
                </div>
                <p className="mt-0.5 text-sm text-[#4a2c1d]/75">
                  @{u.username} {u.phone ? `· ${u.phone}` : ''}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setResetTarget(u)
                    setNewPassword('')
                  }}
                  className="rounded-lg border border-[#c9a15a] px-3 py-1.5 text-xs font-medium text-[#4a2c1d]"
                >
                  {t('employees.resetPassword')}
                </button>
                {u.id !== me?.id &&
                  (u.status === 'ACTIVE' ? (
                    <button
                      type="button"
                      disabled={busyId === u.id}
                      onClick={() => handleStatus(u, 'DISABLED')}
                      className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-700 disabled:opacity-60"
                    >
                      {t('employees.disable')}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busyId === u.id}
                      onClick={() => handleStatus(u, 'ACTIVE')}
                      className="rounded-lg bg-[#4a2c1d] px-3 py-1.5 text-xs font-medium text-[#fffaf0] disabled:opacity-60"
                    >
                      {t('employees.reEnable')}
                    </button>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {resetTarget && (
        <form
          onSubmit={handleResetSubmit}
          className="space-y-3 rounded-2xl border border-[#c9a15a] bg-[#fffaf0] p-4"
        >
          <h3 className="font-semibold">{t('employees.resetTitle', { name: resetTarget.name })}</h3>
          <PasswordInput
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder={t('employees.newPasswordPlaceholder')}
            className="text-sm"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={busyId === resetTarget.id}
              className="rounded-xl bg-[#4a2c1d] px-4 py-2 text-sm font-semibold text-[#fffaf0]"
            >
              {t('employees.savePassword')}
            </button>
            <button
              type="button"
              onClick={() => setResetTarget(null)}
              className="rounded-xl border border-[#c9a15a] px-4 py-2 text-sm font-medium"
            >
              {t('common.cancel')}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}

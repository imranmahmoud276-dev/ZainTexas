import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../useAuth'
import type { Role } from '../types/auth.types'

export function RequireAuth({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 text-sm text-[#4a2c1d]">
        {t('auth.checkingSession')}
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  return <>{children}</>
}

export function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  const { t } = useTranslation()
  const { user } = useAuth()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (user.role !== role) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-[#e6d5b8] bg-[#fffaf0] p-6 text-center text-[#2b1a12]">
        <h2 className="text-lg font-semibold">{t('auth.accessRestricted')}</h2>
        <p className="mt-2 text-sm text-[#4a2c1d]/80">{t('auth.ownerOnlyMsg')}</p>
        <Link
          to="/app"
          className="mt-4 inline-block rounded-xl bg-[#4a2c1d] px-4 py-2 text-sm font-medium text-[#fffaf0]"
        >
          {t('auth.backToWorkspace')}
        </Link>
      </div>
    )
  }

  return <>{children}</>
}

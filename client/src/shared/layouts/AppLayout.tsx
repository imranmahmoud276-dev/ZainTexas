import { useTranslation } from 'react-i18next'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../features/auth'
import LanguageToggle from '../components/LanguageToggle'

const navClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive ? 'bg-[#4a2c1d] text-[#fffaf0]' : 'text-[#4a2c1d] hover:bg-[#eadcc3]'
  }`

export default function AppLayout() {
  const { t } = useTranslation()
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-[#f6efe2] text-[#2b1a12]">
      <header className="border-b border-[#e3d2b4] bg-[#fffaf0]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <Link to="/app" className="text-lg font-bold text-[#4a2c1d]">
              {t('common.posTitle')}
            </Link>
            {user && (
              <span className="rounded-full bg-[#eadcc3] px-2.5 py-0.5 text-xs font-semibold text-[#4a2c1d]">
                {user.role}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 text-sm">
            {user && <span className="hidden text-[#4a2c1d]/80 sm:inline">{user.name}</span>}
            <LanguageToggle />
            <Link to="/" className="text-[#8c5a2b] underline">
              {t('common.publicSite')}
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-[#c9a15a] px-3 py-1.5 font-medium text-[#4a2c1d] hover:bg-[#f2e6d0]"
            >
              {t('common.signOut')}
            </button>
          </div>
        </div>

        <nav className="mx-auto flex max-w-5xl flex-wrap gap-2 px-4 pb-3">
          <NavLink to="/app" end className={navClass}>
            {t('nav.workspace')}
          </NavLink>
          <NavLink to="/app/expenses" className={navClass}>
            {t('nav.expenses')}
          </NavLink>
          {user?.role === 'OWNER' && (
            <>
              <NavLink to="/app/products" className={navClass}>
                {t('nav.products')}
              </NavLink>
              <NavLink to="/app/books" className={navClass}>
                {t('nav.books')}
              </NavLink>
              <NavLink to="/app/employees" className={navClass}>
                {t('nav.employees')}
              </NavLink>
            </>
          )}
        </nav>
      </header>

      <main className="mx-auto max-w-5xl p-4 sm:p-6">
        <Outlet />
      </main>
    </div>
  )
}

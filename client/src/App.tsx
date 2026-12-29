import { useTranslation } from 'react-i18next'
import { Link, Route, Routes } from 'react-router-dom'
import { AuthProvider, LoginPage, RegisterPage, RequireAuth, RequireRole, SetupOwnerPage, useAuth } from './features/auth'
import { BooksAdminPage } from './features/books'
import { EmployeesPage } from './features/employees'
import { ExpensesPage } from './features/expenses'
import { ProductsPage } from './features/products'
import { PublicSite } from './features/public'
import AppLayout from './shared/layouts/AppLayout'

function AppHome() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const isOwner = user?.role === 'OWNER'

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#e3d2b4] bg-[#fffaf0] p-5">
        <h1 className="text-xl font-bold">{t('home.welcome', { name: user?.name ?? '' })}</h1>
        <p className="mt-1 text-sm text-[#4a2c1d]/80">
          {t('home.signedInAs')} <strong>{user?.role}</strong>.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          to="/app/expenses"
          className="rounded-2xl border border-[#c9a15a] bg-[#fffaf0] p-5 transition hover:border-[#4a2c1d]"
        >
          <h2 className="font-semibold">{t('home.expensesTitle')}</h2>
          <p className="mt-1 text-sm text-[#4a2c1d]/75">{t('home.expensesDesc')}</p>
        </Link>
        {isOwner && (
          <>
            <Link
              to="/app/products"
              className="rounded-2xl border border-[#c9a15a] bg-[#fffaf0] p-5 transition hover:border-[#4a2c1d]"
            >
              <h2 className="font-semibold">{t('home.productsTitle')}</h2>
              <p className="mt-1 text-sm text-[#4a2c1d]/75">{t('home.productsDesc')}</p>
            </Link>
            <Link
              to="/app/books"
              className="rounded-2xl border border-[#c9a15a] bg-[#fffaf0] p-5 transition hover:border-[#4a2c1d]"
            >
              <h2 className="font-semibold">{t('home.booksTitle')}</h2>
              <p className="mt-1 text-sm text-[#4a2c1d]/75">{t('home.booksDesc')}</p>
            </Link>
            <Link
              to="/app/employees"
              className="rounded-2xl border border-[#c9a15a] bg-[#fffaf0] p-5 transition hover:border-[#4a2c1d]"
            >
              <h2 className="font-semibold">{t('home.employeesTitle')}</h2>
              <p className="mt-1 text-sm text-[#4a2c1d]/75">{t('home.employeesDesc')}</p>
            </Link>
          </>
        )}
      </div>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/setup" element={<SetupOwnerPage />} />
        <Route
          path="/app"
          element={
            <RequireAuth>
              <AppLayout />
            </RequireAuth>
          }
        >
          <Route index element={<AppHome />} />
          <Route path="expenses" element={<ExpensesPage />} />
          <Route
            path="products"
            element={
              <RequireRole role="OWNER">
                <ProductsPage />
              </RequireRole>
            }
          />
          <Route
            path="books"
            element={
              <RequireRole role="OWNER">
                <BooksAdminPage />
              </RequireRole>
            }
          />
          <Route
            path="employees"
            element={
              <RequireRole role="OWNER">
                <EmployeesPage />
              </RequireRole>
            }
          />
        </Route>
        <Route path="/*" element={<PublicSite />} />
      </Routes>
    </AuthProvider>
  )
}

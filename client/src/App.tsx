import { Link, Route, Routes } from 'react-router-dom'
import { AuthProvider, LoginPage, RegisterPage, RequireAuth, RequireRole, SetupOwnerPage, useAuth } from './features/auth'
import { BooksAdminPage } from './features/books'
import { EmployeesPage } from './features/employees'
import { PublicSite } from './features/public'
import AppLayout from './shared/layouts/AppLayout'

function AppHome() {
  const { user } = useAuth()
  const isOwner = user?.role === 'OWNER'

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#e3d2b4] bg-[#fffaf0] p-5">
        <h1 className="text-xl font-bold">Welcome, {user?.name}</h1>
        <p className="mt-1 text-sm text-[#4a2c1d]/80">
          Signed in as <strong>{user?.role}</strong>.
        </p>
      </div>

      {isOwner && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            to="/app/books"
            className="rounded-2xl border border-[#c9a15a] bg-[#fffaf0] p-5 transition hover:border-[#4a2c1d]"
          >
            <h2 className="font-semibold">Book Reading Corner</h2>
            <p className="mt-1 text-sm text-[#4a2c1d]/75">Add, edit, or hide books on the public shelf.</p>
          </Link>
          <Link
            to="/app/employees"
            className="rounded-2xl border border-[#c9a15a] bg-[#fffaf0] p-5 transition hover:border-[#4a2c1d]"
          >
            <h2 className="font-semibold">Employees &amp; Approvals</h2>
            <p className="mt-1 text-sm text-[#4a2c1d]/75">
              Approve staff accounts, disable access, or reset passwords.
            </p>
          </Link>
        </div>
      )}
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

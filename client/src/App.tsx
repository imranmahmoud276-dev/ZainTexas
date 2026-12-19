import { Link, Route, Routes } from 'react-router-dom'
import { PublicSite } from './features/public'

function LoginPlaceholder() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-bold">Staff Sign In</h1>
      <p className="text-sm text-gray-600">Authentication will be added here next.</p>
      <Link to="/" className="text-sm font-medium underline">
        Back to public site
      </Link>
    </main>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPlaceholder />} />
      {/* TODO: mount protected /app/* staff & owner routes before /* */}
      <Route path="/*" element={<PublicSite />} />
    </Routes>
  )
}
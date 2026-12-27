import { Navigate, Route, Routes } from 'react-router-dom'
import SitePage from './pages/SitePage'

/**
 * All public routes. App.tsx (Imran) mounts it once, after the /login and /app routes:
 *   <Route path="/*" element={<PublicSite />} />
 *
 * The website is one page. Addresses of the earlier pages lead to its sections.
 */
export default function PublicSite() {
  return (
    <Routes>
      <Route index element={<SitePage />} />
      <Route path="menu" element={<Navigate to="/#menu" replace />} />
      <Route path="books" element={<Navigate to="/#bookshelf" replace />} />
      <Route path="about" element={<Navigate to="/#visit" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

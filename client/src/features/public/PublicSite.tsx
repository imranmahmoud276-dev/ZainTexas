import { Navigate, Route, Routes } from 'react-router-dom'
import BooksPage from '../books/pages/BooksPage'
import PublicLayout from './PublicLayout'
import AboutPage from './pages/AboutPage'
import EventDetailPage from './pages/EventDetailPage'
import EventsPage from './pages/EventsPage'
import HomePage from './pages/HomePage'
import MenuPage from './pages/MenuPage'

/**
 * All public routes. App.tsx (Imran) mounts it once, after the /login and /app routes:
 *   <Route path="/*" element={<PublicSite />} />
 */
export default function PublicSite() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="menu" element={<MenuPage />} />
        <Route path="events" element={<EventsPage />} />
        <Route path="events/:eventId" element={<EventDetailPage />} />
        <Route path="books" element={<BooksPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

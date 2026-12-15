/**
 * Owner: AnbuHabib
 * Scope: Public website (not in the README yet). No login needed.
 * Design source: Figma Make "Texas Coffee POS App", public site pages.
 *
 * Routes (PublicSite.tsx):
 *   /              HomePage         hero, promotions, story, menu highlights, events, book corner, visit us
 *   /menu          MenuPage         read-only menu with category tabs (data: features/products fetchPublicMenu)
 *   /events        EventsPage       upcoming + past events
 *   /events/:id    EventDetailPage  add to calendar, share
 *   /books         BooksPage        from features/books (public shelf)
 *   /about         AboutPage
 * "Sign in" goes to /login, which belongs to auth (Imran).
 *
 * Files:
 * - PublicLayout.tsx    header, EN/አማ toggle, mobile menu, footer; loads fonts and public-site.css
 * - public-site.css     Figma styles, scoped under .public-site so they don't leak into the staff app
 * - components/         ui.tsx (Button, Badge, Search, BookCover, ...), EventGrid.tsx
 * - data/               mock promotions, events and shop info until their APIs exist
 *
 * To show it, Imran mounts it in App.tsx:  <Route path="/*" element={<PublicSite />} />
 */

export { default as PublicSite } from './PublicSite'

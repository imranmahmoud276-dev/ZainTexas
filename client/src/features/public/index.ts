/**
 * Owner: AnbuHabib
 * Scope: Public website (not in the README yet). No login needed, and no server needed for the first launch.
 * Design source: Figma Make "Coffeehouse Bookshelf Website".
 *
 * PublicSite.tsx mounts one page (pages/SitePage.tsx), told as one visit: street and door, room, bookshelf with
 * reservations, menu, and the 50 metres from Ethio telecom back to the door.
 *
 * Files:
 * - pages/SitePage.tsx  the page
 * - site.css            its look, scoped to .zt-site so it doesn't leak into the staff app
 * - components/site/    the scenes. DepthPhoto moves inside a photo with its depth map (NAME-depth.webp);
 *                       motion.ts is the one clock, with the pause button and the phone's reduced-motion setting
 * - assets/site/        photos and their depth maps
 * - data/siteText.ts    every word, in English and Amharic
 * - data/siteInfo.ts    phone and opening hours (sample hours: HOURS_ARE_SAMPLE)
 * - data/books.ts       sample books; fetchShelf() is the one place to change when books come from the database
 * The menu comes from features/products fetchPublicMenu() (sample menu: MENU_IS_SAMPLE).
 *
 * Waiting for the server:
 * - "Staff sign in" is not linked yet. /login still works.
 * - Events pages (pages/EventsPage.tsx, EventDetailPage.tsx) load /api/events, so they are not routed yet.
 * - Reservations stay on the reader's phone and reach the shop by text message.
 */

export { default as PublicSite } from './PublicSite'

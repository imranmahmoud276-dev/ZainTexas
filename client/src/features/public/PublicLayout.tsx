import { useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Button } from './components/ui'
import { shop } from './data/publicContent'
import { LocaleContext, type Locale } from './locale'
import './public-site.css'

const FONTS =
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+Ethiopic:wght@400;500;600;700&family=Noto+Serif+Ethiopic:wght@600;700&family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Sacramento&display=swap'

/** Where "Sign in" goes. The login page itself belongs to auth (Imran). */
const LOGIN_PATH = '/login'
const YEAR = new Date().getFullYear()

const publicNav = [
  { path: '/', en: 'Home', am: 'መነሻ' },
  { path: '/menu', en: 'Menu', am: 'ዝርዝር' },
  { path: '/events', en: 'Events', am: 'ዝግጅቶች' },
  { path: '/books', en: 'Books', am: 'መጽሐፍት' },
  { path: '/about', en: 'About', am: 'ስለ እኛ' },
]

function isActive(current: string, path: string) {
  return path === '/' ? current === '/' : current === path || current.startsWith(`${path}/`)
}

/** Public website shell: header, mobile menu, footer. No login needed. */
export default function PublicLayout() {
  const [locale, setLocale] = useState<Locale>('EN')
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const go = (path: string) => {
    navigate(path)
    setOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const signIn = () => {
    setOpen(false)
    navigate(LOGIN_PATH)
  }

  return (
    <LocaleContext.Provider value={{ locale, setLocale }}>
      {/* React 19 moves this <link> into <head>. */}
      <link rel="stylesheet" href={FONTS} precedence="default" />
      <div className="public-site">
        <header className="public-header">
          <button type="button" className="public-brand" onClick={() => go('/')}>
            <span>TX</span>
            <b>
              Texas Coffee <i>&</i> Dairy Lounge
            </b>
          </button>
          <nav>
            {publicNav.map((n) => (
              <button
                type="button"
                className={isActive(pathname, n.path) ? 'active' : ''}
                onClick={() => go(n.path)}
                key={n.path}
              >
                {locale === 'EN' ? n.en : n.am}
              </button>
            ))}
          </nav>
          <div>
            <div className="public-lang">
              <button type="button" className={locale === 'EN' ? 'active' : ''} onClick={() => setLocale('EN')}>
                EN
              </button>
              <i />{' '}
              <button type="button" className={locale === 'AM' ? 'active' : ''} onClick={() => setLocale('AM')}>
                አማ
              </button>
            </div>
            <Button variant="secondary" onClick={signIn}>
              Sign in
            </Button>
            <button type="button" className="public-menu-btn" onClick={() => setOpen(true)} aria-label="Open menu">
              <span />
              <span />
              <span />
            </button>
          </div>
        </header>

        {open && (
          <div className="public-mobile-menu">
            <button type="button" className="menu-close" onClick={() => setOpen(false)} aria-label="Close menu">
              ×
            </button>
            <div className="brand-mark large">
              <span>TX</span>
            </div>
            <p>TEXAS COFFEE & DAIRY LOUNGE</p>
            <nav>
              {publicNav.map((n, i) => (
                <button type="button" onClick={() => go(n.path)} key={n.path}>
                  <small>0{i + 1}</small>
                  {locale === 'EN' ? n.en : n.am}
                </button>
              ))}
            </nav>
            <Button onClick={signIn}>Staff sign in</Button>
          </div>
        )}

        <main>
          <Outlet />
        </main>

        <footer className="public-footer">
          <div className="footer-brand">
            <div className="brand-mark large">
              <span>TX</span>
            </div>
            <div>
              <h2>Texas Coffee & Dairy Lounge</h2>
              <em>Good Coffee • Fresh Dairy</em>
            </div>
          </div>
          <div>
            <h3>Visit us</h3>
            <p>{shop.address}</p>
            <a href={shop.phoneHref}>{shop.phone}</a>
          </div>
          <div>
            <h3>Opening hours</h3>
            {shop.hours.map((h) => (
              <p key={h.days}>
                {h.days} · {h.time}
              </p>
            ))}
          </div>
          <div>
            <h3>Explore</h3>
            <button type="button" onClick={() => go('/menu')}>
              Menu
            </button>
            <button type="button" onClick={() => go('/events')}>
              Events
            </button>
            <button type="button" onClick={() => go('/books')}>
              Book Corner
            </button>
          </div>
          <div>
            <h3>Follow</h3>
            <p>Instagram · Facebook · TikTok</p>
            <button type="button" className="staff-link" onClick={signIn}>
              Staff sign in →
            </button>
          </div>
          <small>© {YEAR} Texas Coffee & Dairy Lounge · Worabe, Ethiopia</small>
        </footer>
      </div>
    </LocaleContext.Provider>
  )
}

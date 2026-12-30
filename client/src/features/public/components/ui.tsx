import { useState, type ReactNode } from 'react'
import { fetchActivePromotions } from '../api/publicApi'
import type { Locale } from '../locale'
import { useLoad } from '../useLoad'

/** Small UI pieces from the Figma Make design. Styles live in ../public-site.css. */

export type IconName = 'coffee' | 'box' | 'book' | 'search' | 'calendar' | 'arrow'

const icons: Record<IconName, ReactNode> = {
  coffee: (
    <>
      <path d="M4 9h13v5a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6V9Z" />
      <path d="M17 11h1a3 3 0 0 1 0 6h-2M7 3v3m4-3v3m4-3v3" />
    </>
  ),
  box: (
    <>
      <path d="m3 7 9-4 9 4-9 4-9-4Z" />
      <path d="m3 7 9 4 9-4v10l-9 4-9-4V7Zm9 4v10" />
    </>
  ),
  book: (
    <>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14Z" />
      <path d="M4 19.5V5.5M8 7h8m-8 4h6" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </>
  ),
  arrow: <path d="m5 12 14 0m-5-5 5 5-5 5" />,
}

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {icons[name]}
    </svg>
  )
}

type Tone = 'green' | 'red' | 'gold' | 'neutral'

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: Tone }) {
  return <span className={`badge ${tone}`}>{children}</span>
}

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

export function Button({
  children,
  variant = 'primary',
  icon,
  onClick,
  disabled,
}: {
  children: ReactNode
  variant?: Variant
  icon?: IconName
  onClick?: () => void
  disabled?: boolean
}) {
  return (
    <button type="button" className={`btn ${variant}`} onClick={onClick} disabled={disabled}>
      {icon && <Icon name={icon} size={18} />}
      <span>{children}</span>
    </button>
  )
}

export function Search({
  value,
  onChange,
  placeholder = 'Search...',
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
}) {
  return (
    <label className="search">
      <Icon name="search" size={19} />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </label>
  )
}

export function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="empty">
      <div>
        <Icon name="coffee" size={28} />
      </div>
      <b>{title}</b>
      <p>{text}</p>
    </div>
  )
}

export function LoadingCard() {
  return (
    <div className="loading-card" aria-label="Loading">
      <i />
      <i />
      <i />
      <i />
    </div>
  )
}

export function ErrorCard({ title, onRetry }: { title: string; onRetry: () => void }) {
  return (
    <div className="error-card" role="alert">
      <b>!</b>
      <h3>{title}</h3>
      <Button variant="secondary" onClick={onRetry}>
        Retry
      </Button>
    </div>
  )
}

export function PublicHeading({
  kicker,
  title,
  action,
  onClick,
}: {
  kicker: string
  title: string
  action?: string
  onClick?: () => void
}) {
  return (
    <div className="public-heading">
      <div>
        <p>{kicker}</p>
        <h2>{title}</h2>
      </div>
      {action && (
        <button type="button" onClick={onClick}>
          {action} <Icon name="arrow" size={16} />
        </button>
      )}
    </div>
  )
}

/** Styled placeholder cover. `n` picks one of six cover colors. */
export function BookCover({ n, title, author }: { n: number; title: string; author: string }) {
  return (
    <div className={`book-cover cover-${n % 6}`}>
      <span>
        Texas
        <br />
        Reading Corner
      </span>
      <i />
      <b>{title}</b>
      <small>{author}</small>
    </div>
  )
}

export function PromoCarousel({ locale }: { locale: Locale }) {
  const [active, setActive] = useState(0)
  const { state } = useLoad(fetchActivePromotions)
  const list = state.status === 'ready' ? state.data : []
  if (list.length === 0) return null
  const safeIndex = active % list.length
  const p = list[safeIndex]
  const am = locale === 'AM'
  return (
    <div className={`promo-carousel promo-slide-${safeIndex % 3}`}>
      <p>PROMOTION · ማስታወቂያ</p>
      <h2>{am ? p.titleAm : p.title}</h2>
      <span>{am ? p.textAm : p.text}</span>
      <small>{am ? p.whenAm : p.when}</small>
      <div>
        {list.map((promo, i) => (
          <button
            type="button"
            aria-label={`Promotion ${i + 1}`}
            className={i === safeIndex ? 'active' : ''}
            onClick={() => setActive(i)}
            key={promo.id}
          />
        ))}
      </div>
    </div>
  )
}

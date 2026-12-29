import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'

// Brand lockup: bolt badge + EV RESCUE wordmark.
// tone="light" is for dark backgrounds (footer, hero).
export default function Logo({ tone = 'dark', withTagline = false, className = '' }) {
  const isLight = tone === 'light'

  return (
    <Link to="/" className={`group inline-flex items-center gap-3 ${className}`}>
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:-rotate-6 ${
          isLight ? 'bg-ev-light text-ev-dark' : 'bg-ev-dark text-ev-light'
        }`}
      >
        <Icon name="bolt" className="h-5 w-5" strokeWidth={2.2} />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-lg font-extrabold tracking-tight ${
            isLight ? 'text-white' : 'text-ev-dark'
          }`}
        >
          EV RESCUE
        </span>
        {withTagline && (
          <span
            className={`mt-1 text-[0.68rem] font-medium tracking-wide ${
              isLight ? 'text-white/70' : 'text-ev-muted'
            }`}
          >
            Charge Anywhere, Get Help Everywhere.
          </span>
        )}
      </span>
    </Link>
  )
}

// Lightweight hand-written SVG icon set (no icon library, no copyrighted images).
// Usage: <Icon name="bolt" className="h-5 w-5" />
const ICONS = {
  bolt: <path d="M13 2.5 5 13.5h5.6L9.8 21.5 19 10.5h-5.8L13 2.5Z" />,
  towTruck: (
    <>
      <path d="M3 16V8.5A1.5 1.5 0 0 1 4.5 7H13a1 1 0 0 1 1 1v8" />
      <path d="M14 10h3.6a2 2 0 0 1 1.6.8l2.4 3.2v2h-1" />
      <path d="M3 16h2M9 16h6M19 16h1" />
      <circle cx="7" cy="17.5" r="2" />
      <circle cx="17" cy="17.5" r="2" />
    </>
  ),
  tire: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3.5V9M12 15v5.5M3.5 12H9M15 12h5.5" />
    </>
  ),
  wrench: (
    <path d="M14.6 6.4a4.2 4.2 0 0 0-5.5 5.5L3.4 17.6a1.8 1.8 0 0 0 2.6 2.6l5.7-5.7a4.2 4.2 0 0 0 5.5-5.5l-2.5 2.5-2.4-.6-.6-2.4 2.5-2.5Z" />
  ),
  batteryCheck: (
    <>
      <rect x="2.5" y="7.5" width="16" height="9.5" rx="2.5" />
      <path d="M21.5 11v2.5" />
      <path d="m7.8 12.4 1.9 1.9 3.6-3.8" />
    </>
  ),
  siren: (
    <>
      <path d="M7 17.5v-5a5 5 0 0 1 10 0v5" />
      <rect x="4.5" y="17.5" width="15" height="3" rx="1.5" />
      <path d="M12 2.5v2M5.2 5.4l1.4 1.4M18.8 5.4l-1.4 1.4" />
    </>
  ),
  shieldCheck: (
    <>
      <path d="M12 3 19 6v5.2c0 4.4-2.9 7.5-7 9.3-4.1-1.8-7-4.9-7-9.3V6l7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 1.8" />
    </>
  ),
  mapPin: (
    <>
      <path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  phone: (
    <path d="M5.2 4h3.6l1.8 4.5-2.2 1.4a12.5 12.5 0 0 0 5.7 5.7l1.4-2.2 4.5 1.8v3.6a2 2 0 0 1-2.1 2A16.2 16.2 0 0 1 3.2 6.1 2 2 0 0 1 5.2 4Z" />
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m3.5 7.5 8.5 5.7 8.5-5.7" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  arrowRight: <path d="M4.5 12h15M13.5 6l6 6-6 6" />,
  chevronDown: <path d="m6 9 6 6 6-6" />,
  check: <path d="m5 12.5 4.5 4.5L19 7" />,
  star: (
    <path
      d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8L3.5 9.7l5.9-.9L12 3.5Z"
      fill="currentColor"
      stroke="none"
    />
  ),
  creditCard: (
    <>
      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
      <path d="M2.5 10h19M6.5 15h3" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
      <path d="M15.5 5.3a3.2 3.2 0 0 1 0 5.4" />
      <path d="M17.5 14.4c2 .8 3.5 2.9 3.5 5.6" />
    </>
  ),
  route: (
    <>
      <circle cx="6" cy="19" r="2.5" />
      <circle cx="18" cy="5" r="2.5" />
      <path d="M12 19h4.5a3.5 3.5 0 0 0 0-7h-9a3.5 3.5 0 0 1 0-7H12" />
    </>
  ),
  sparkles: (
    <>
      <path d="M12 3.5 13.9 9l5.6 1.9-5.6 1.9L12 18.5l-1.9-5.7L4.5 10.9 10.1 9 12 3.5Z" />
      <path d="M19 15.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2Z" />
    </>
  ),
  headset: (
    <>
      <path d="M4 13v-1a8 8 0 0 1 16 0v1" />
      <rect x="3" y="13" width="3.5" height="6" rx="1.5" />
      <rect x="17.5" y="13" width="3.5" height="6" rx="1.5" />
      <path d="M20 19a2.5 2.5 0 0 1-2.5 2.5H14" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5M12 7.8h.01" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2" />
    </>
  ),
  send: <path d="M21.5 2.5 11 13M21.5 2.5l-6.7 19-3.8-8.5-8.5-3.8 19-6.7Z" />,
  grid: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4" />
    </>
  ),
  bell: (
    <>
      <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2H4.5L6 16.5Z" />
      <path d="M10 20a2.2 2.2 0 0 0 4 0" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20.5c0-3.6 3.4-6.5 7.5-6.5s7.5 2.9 7.5 6.5" />
    </>
  ),
  logout: (
    <>
      <path d="M10 4.5H6.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2H10" />
      <path d="m15 8 4 4-4 4M19 12H9" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  car: (
    <>
      <path d="M4 15.5v-3l2-4.5a1.6 1.6 0 0 1 1.5-1h9a1.6 1.6 0 0 1 1.5 1l2 4.5v3" />
      <path d="M4 12.5h16M4 15.5h16" />
      <circle cx="7.5" cy="16.5" r="1.8" />
      <circle cx="16.5" cy="16.5" r="1.8" />
    </>
  ),
  pencil: (
    <path d="M4 20h4.5L19 9.5a1.8 1.8 0 0 0 0-2.5l-2-2a1.8 1.8 0 0 0-2.5 0L4 15.5V20Z" />
  ),
  trash: (
    <>
      <path d="M4 6.5h16M9.5 6V4.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V6M6.5 6.5l1 13h9l1-13" />
      <path d="M10 10.5v6M14 10.5v6" />
    </>
  ),
}

export default function Icon({ name, className = 'h-5 w-5', strokeWidth = 1.8 }) {
  const content = ICONS[name]
  if (!content) return null

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {content}
    </svg>
  )
}

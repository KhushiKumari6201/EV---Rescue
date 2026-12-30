// Menu shown in the driver dashboard sidebar (DriverLayout).
// Every entry has a matching route in routes/AppRoutes.jsx so no link is dead.
// Booking Requests is a labelled placeholder until the driver lifecycle phase.
export const DRIVER_NAV_GROUPS = [
  {
    label: 'Overview',
    items: [{ label: 'Driver Dashboard', to: '/driver/dashboard', icon: 'grid', end: true }],
  },
  {
    label: 'Work',
    items: [
      { label: 'Booking Requests', to: '/driver/bookings/requests', icon: 'bolt' },
      { label: 'Booking History', to: '/driver/bookings', icon: 'calendar', end: true },
    ],
  },
  {
    label: 'Account',
    items: [
      { label: 'Earnings', to: '/driver/earnings', icon: 'creditCard', end: true },
      { label: 'My Profile', to: '/driver/profile', icon: 'user', end: true },
    ],
  },
]

export const DRIVER_NAV_ITEMS = DRIVER_NAV_GROUPS.flatMap((group) => group.items)

// Friendly label for the topbar: exact menu match first, then the closest parent.
export function getDriverPageTitle(pathname = '') {
  const exact = DRIVER_NAV_ITEMS.find((item) => item.to === pathname)
  if (exact) return exact.label

  const parent = [...DRIVER_NAV_ITEMS]
    .sort((a, b) => b.to.length - a.to.length)
    .find((item) => pathname.startsWith(`${item.to}/`))

  return parent ? parent.label : 'Driver dashboard'
}

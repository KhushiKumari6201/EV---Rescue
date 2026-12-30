// Menu shown in the customer dashboard sidebar (CustomerLayout).
// Every entry has a matching route in routes/AppRoutes.jsx so no link is dead.
// Pages that are not built yet show a clearly labelled "Coming soon" card.
export const CUSTOMER_NAV_GROUPS = [
  {
    label: 'Overview',
    items: [{ label: 'Dashboard overview', to: '/customer/dashboard', icon: 'grid', end: true }],
  },
  {
    label: 'Services',
    items: [
      { label: 'Book Charging', to: '/customer/bookings/new', icon: 'bolt' },
      { label: 'Emergency Charging', to: '/customer/bookings/emergency/new', icon: 'siren' },
      { label: 'My Bookings', to: '/customer/bookings', icon: 'calendar', end: true },
      { label: 'Roadside Help', to: '/customer/assistance/new', icon: 'siren' },
      { label: 'My Requests', to: '/customer/assistance', icon: 'wrench', end: true },
      { label: 'Reviews', to: '/customer/reviews', icon: 'star', end: true },
    ],
  },
  {
    label: 'Garage',
    items: [
      { label: 'My Vehicles', to: '/customer/vehicles', icon: 'car', end: true },
      { label: 'Charging Stations', to: '/customer/stations', icon: 'mapPin', end: true },
    ],
  },
  {
    label: 'Account',
    items: [
      { label: 'Notifications', to: '/customer/notifications', icon: 'bell', end: true },
      { label: 'Help & Support', to: '/customer/help', icon: 'headset', end: true },
      { label: 'My Profile', to: '/customer/profile', icon: 'user', end: true },
    ],
  },
]

export const CUSTOMER_NAV_ITEMS = CUSTOMER_NAV_GROUPS.flatMap((group) => group.items)

// Friendly label for the topbar: exact menu match first, then the closest parent.
export function getCustomerPageTitle(pathname = '') {
  const exact = CUSTOMER_NAV_ITEMS.find((item) => item.to === pathname)
  if (exact) return exact.label

  const parent = [...CUSTOMER_NAV_ITEMS]
    .sort((a, b) => b.to.length - a.to.length)
    .find((item) => pathname.startsWith(`${item.to}/`))

  return parent ? parent.label : 'Customer dashboard'
}

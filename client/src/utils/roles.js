// Where each role lands after login, plus friendly labels for the UI.
export const ROLE_HOME = {
  customer: '/customer/dashboard',
  driver: '/driver/dashboard',
  admin: '/admin/dashboard',
}

// The URL prefix owned by each role. Every page under a role's area (for
// example /customer/profile) is allowed as a post-login return page.
export const ROLE_AREA = {
  customer: '/customer',
  driver: '/driver',
  admin: '/admin',
}

export const ROLE_LABELS = {
  customer: 'Customer',
  driver: 'Driver',
  admin: 'Admin',
}

// Safe fallback: an unknown role simply goes to the public home page.
export function roleHome(role) {
  return ROLE_HOME[role] || '/'
}

// After login / sign-up, return to the page the user originally wanted only if
// it belongs to their own role area; otherwise go to their role dashboard.
export function postLoginPath(user, from) {
  const home = roleHome(user?.role)
  const area = ROLE_AREA[user?.role]
  const fromPath = from?.pathname
  const fromBelongsToRole =
    Boolean(fromPath && area) && (fromPath === area || fromPath.startsWith(`${area}/`))

  if (fromBelongsToRole) {
    return `${fromPath}${from?.search || ''}${from?.hash || ''}`
  }
  return home
}

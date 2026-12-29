import { startTransition } from 'react'
import { useNavigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth.js'
import usePageTitle from '../hooks/usePageTitle.js'
import { ROLE_LABELS } from '../utils/roles.js'
import Badge from './Badge.jsx'
import Button from './Button.jsx'
import Container from './Container.jsx'
import Icon from './Icon.jsx'
import PageHeader from './PageHeader.jsx'

// Honest placeholder content for the driver and admin roles (the customer area
// moved to the real CustomerLayout in Phase 5). Real tools are listed as
// "coming next" so nothing here pretends to be a working feature yet.
const ROLE_CONTENT = {
  driver: {
    eyebrow: 'Driver dashboard',
    label: 'Driver',
    description:
      'This is where approved rescue drivers will manage their availability and active jobs. Driver tools arrive in a later phase.',
    nextTitle: 'Your rescue runs will be managed here',
    nextIntro: 'These driver tools are planned for later phases and are not live yet:',
    nextSteps: [
      'Go available or offline and see nearby charging and roadside jobs',
      'Accept a job and move it through each status step',
      'Share live location and confirm the energy delivered at completion',
    ],
    placeholderNote:
      'Driver onboarding and job tools are not built yet. Driver accounts are not open for public sign-up; this screen confirms that the driver role route is protected.',
  },
  admin: {
    eyebrow: 'Admin dashboard',
    label: 'Admin',
    description:
      'This is the control room for EV Rescue. User management, driver approvals, pricing and booking oversight will appear here in later phases.',
    nextTitle: 'Operations tools are on the way',
    nextIntro: 'These admin tools are planned for later phases and are not live yet:',
    nextSteps: [
      'Manage customer and driver accounts, and activate or deactivate users',
      'Approve drivers, assign service vans and monitor every job',
      'Maintain pricing lists, review payments and moderate driver reviews',
    ],
    placeholderNote:
      'Admin management tools are not built yet. This screen only confirms that the seeded admin login and admin role protection work.',
  },
}

// "Asha Sharma" -> "AS"; falls back to "EV" when there is no name.
function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'EV'
  return parts
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

// Shared placeholder dashboard used by the /driver and /admin routes.
export default function RoleDashboardPlaceholder({ role }) {
  const content = ROLE_CONTENT[role] || ROLE_CONTENT.driver
  usePageTitle(`${content.label} dashboard`)

  const { user, logout } = useAuth()
  const navigate = useNavigate()

  // ProtectedRoute already guarantees a user; this keeps the component safe.
  if (!user) return null

  const firstName = user.name.trim().split(/\s+/)[0] || 'there'
  const initials = getInitials(user.name)
  const roleLabel = ROLE_LABELS[user.role] || content.label

  function handleLogout() {
    // Logout and navigation happen together so the protected route guard
    // does not race ahead and redirect to /login.
    startTransition(() => {
      logout()
      navigate('/', { replace: true })
    })
  }

  return (
    <>
      <PageHeader eyebrow={content.eyebrow} title={`Welcome, ${firstName}`} description={content.description}>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="light" dot>
            {roleLabel} account
          </Badge>
          <Badge variant="amber">Placeholder dashboard</Badge>
        </div>
      </PageHeader>

      <section className="bg-ev-grey py-14 sm:py-20">
        <Container className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          {/* What comes next */}
          <div className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft sm:p-9">
            <Badge variant="mint" dot>
              What&rsquo;s coming next
            </Badge>
            <h2 className="mt-4 font-display text-2xl font-bold text-ev-dark sm:text-[1.7rem]">
              {content.nextTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ev-muted">{content.nextIntro}</p>

            <ol className="mt-6 space-y-3.5">
              {content.nextSteps.map((step, index) => (
                <li key={step} className="flex items-start gap-3.5 rounded-2xl bg-ev-grey px-4 py-3.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ev-dark font-display text-xs font-bold text-ev-light">
                    {index + 1}
                  </span>
                  <span className="text-sm leading-relaxed text-ev-ink/80">{step}</span>
                </li>
              ))}
            </ol>

            <p className="mt-6 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
              <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                <strong className="font-semibold">Placeholder dashboard.</strong>{' '}
                {content.placeholderNote}
              </span>
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Button
                to="/"
                variant="dark"
                leftIcon={<Icon name="arrowRight" className="h-4 w-4 rotate-180" />}
              >
                Back to home
              </Button>
              <Button to="/services" variant="outline">
                Explore services
              </Button>
            </div>
          </div>

          {/* Real account details from GET /api/auth/me */}
          <aside className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft sm:p-8 lg:sticky lg:top-24">
            <div className="flex items-center gap-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-ev-dark font-display text-lg font-bold text-ev-light">
                {initials}
              </span>
              <div className="min-w-0">
                <h2 className="truncate font-display text-xl font-bold text-ev-dark">{user.name}</h2>
                <p className="mt-1">
                  <Badge variant="mint">{roleLabel}</Badge>
                </p>
              </div>
            </div>

            <dl className="mt-6 space-y-3 text-sm">
              <div className="flex items-start justify-between gap-4 border-b border-ev-dark/8 pb-3">
                <dt className="text-ev-muted">Email</dt>
                <dd className="break-all text-right font-semibold text-ev-dark">{user.email}</dd>
              </div>
              <div className="flex items-start justify-between gap-4 border-b border-ev-dark/8 pb-3">
                <dt className="text-ev-muted">Phone</dt>
                <dd className="text-right font-semibold text-ev-dark">{user.phone}</dd>
              </div>
              <div className="flex items-start justify-between gap-4 border-b border-ev-dark/8 pb-3">
                <dt className="text-ev-muted">Account type</dt>
                <dd className="text-right font-semibold text-ev-dark">{roleLabel}</dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-ev-muted">Status</dt>
                <dd className="inline-flex items-center gap-1.5 font-semibold text-ev-green">
                  <Icon name="check" className="h-4 w-4" strokeWidth={2.4} />
                  Active
                </dd>
              </div>
            </dl>

            <div className="mt-7 border-t border-ev-dark/10 pt-6">
              <p className="text-xs leading-relaxed text-ev-muted">
                You are signed in with a JWT session. Logging out clears it from this browser.
              </p>
              <Button type="button" variant="outline" className="mt-4 w-full" onClick={handleLogout}>
                Log out
              </Button>
            </div>
          </aside>
        </Container>
      </section>
    </>
  )
}

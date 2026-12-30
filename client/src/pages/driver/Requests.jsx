import Badge from '../../components/Badge.jsx'
import Button from '../../components/Button.jsx'
import Icon from '../../components/Icon.jsx'
import usePageTitle from '../../hooks/usePageTitle.js'

const PLANNED = [
  'See nearby Pending booking requests while you are online',
  'Accept a job with your assigned van, or get assigned by an admin',
  'Move through On The Way → Arrived → Charging → Completed with your van',
  'Share live location on active jobs and get paid after completion',
]

// "/driver/bookings/requests" - honest placeholder: the job pool/accept flow
// arrives with the booking lifecycle phase. Nothing here is faked.
export default function DriverRequests() {
  usePageTitle('Booking Requests')

  return (
    <div className="mx-auto max-w-3xl">
      <section className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft sm:p-9">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ev-mint text-ev-dark">
            <Icon name="bolt" className="h-6 w-6" />
          </span>
          <Badge variant="amber" dot>
            Coming soon
          </Badge>
        </div>

        <h1 className="mt-5 font-display text-2xl font-bold text-ev-dark sm:text-3xl">Booking Requests</h1>
        <p className="mt-3 text-sm leading-relaxed text-ev-muted sm:text-base">
          New charging requests will appear here so online drivers can accept them. That job flow is
          not live yet — for now you can toggle availability, view your profile, earnings and assigned
          booking history.
        </p>

        <h2 className="mt-8 font-display text-lg font-bold text-ev-dark">What this page will do</h2>
        <ul className="mt-4 space-y-3">
          {PLANNED.map((item) => (
            <li
              key={item}
              className="flex items-start gap-3 rounded-2xl bg-ev-grey px-4 py-3 text-sm leading-relaxed text-ev-ink/80"
            >
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ev-mint text-ev-green">
                <Icon name="check" className="h-3 w-3" strokeWidth={2.6} />
              </span>
              {item}
            </li>
          ))}
        </ul>

        <p className="mt-7 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
          <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            <strong className="font-semibold">This page is a placeholder.</strong> No requests are
            shown because drivers cannot accept bookings yet.
          </span>
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Button to="/driver/dashboard" variant="dark">
            Back to dashboard
          </Button>
          <Button to="/driver/bookings" variant="outline">
            View booking history
          </Button>
        </div>
      </section>
    </div>
  )
}

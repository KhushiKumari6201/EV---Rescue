import CustomerComingSoon from '../../components/customer/CustomerComingSoon.jsx'

const PLANNED = [
  'Estimates you calculate on Book Charging will be saved here once booking saving is live',
  'Open a booking to follow its status from Pending to Completed',
  'Cancel a booking while it is still Pending',
  'Pay for a completed booking and leave a rating',
]

// Placeholder for "/customer/bookings". Phase 7 calculates estimates but does
// not save bookings yet, so there is honestly nothing to list here.
export default function CustomerBookings() {
  return (
    <CustomerComingSoon
      icon="calendar"
      title="My Bookings"
      description="Your charging bookings will be listed here with their live status, so you can track a rescue or look back at past jobs."
      planned={PLANNED}
      note="Bookings are not saved yet. You can already calculate a price on the Book Charging page - saving bookings arrives in the next phase, so there is no booking history to show."
    />
  )
}

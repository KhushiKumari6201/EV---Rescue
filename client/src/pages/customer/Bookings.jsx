import CustomerComingSoon from '../../components/customer/CustomerComingSoon.jsx'

const PLANNED = [
  'See upcoming and past charging bookings in one list',
  'Open a booking to follow its status from Pending to Completed',
  'Cancel a booking while it is still Pending',
  'Pay for a completed booking and leave a rating',
]

// Placeholder for "/customer/bookings". Real booking history arrives with the
// charging bookings phase.
export default function CustomerBookings() {
  return (
    <CustomerComingSoon
      icon="calendar"
      title="My Bookings"
      description="Your charging bookings will be listed here with their live status, so you can track a rescue or look back at past jobs."
      planned={PLANNED}
    />
  )
}

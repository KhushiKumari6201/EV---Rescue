import CustomerComingSoon from '../../components/customer/CustomerComingSoon.jsx'

const PLANNED = [
  'Pick one of your saved electric vehicles',
  'Drop a pin on the map or use your current location',
  'See an upfront price calculated by the server before you confirm',
  'Track the rescue van and its progress towards you',
]

// Placeholder for "/customer/bookings/new". The real booking form arrives with
// the charging bookings phase.
export default function CustomerNewBooking() {
  return (
    <CustomerComingSoon
      icon="bolt"
      title="Book mobile charging"
      description="Request a charging van to come to your EV at home, at work or on the road. The booking form is not built yet."
      planned={PLANNED}
    />
  )
}

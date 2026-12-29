import CustomerComingSoon from '../../components/customer/CustomerComingSoon.jsx'

const PLANNED = [
  'Booking and roadside request status updates',
  'Payment confirmations and receipts',
  'Mark notifications as read and clear them from your inbox',
  'Live updates while a rescue van is on the way',
]

// Placeholder for "/customer/notifications". Real notifications arrive with the
// notifications phase.
export default function CustomerNotifications() {
  return (
    <CustomerComingSoon
      icon="bell"
      title="Notifications"
      description="Updates about your bookings, roadside requests and payments will appear here."
      planned={PLANNED}
    />
  )
}

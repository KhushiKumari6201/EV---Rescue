import CustomerComingSoon from '../../components/customer/CustomerComingSoon.jsx'

const PLANNED = [
  'See active and past roadside assistance requests',
  'Follow the status of each request and the assigned rescue van',
  'Cancel a request before a driver accepts it',
  'Pay for a completed job and review the driver',
]

// Placeholder for "/customer/assistance". Real request history arrives with the
// roadside assistance phase.
export default function CustomerAssistanceList() {
  return (
    <CustomerComingSoon
      icon="wrench"
      title="My Requests"
      description="Your roadside assistance requests will be listed here, with their status and history."
      planned={PLANNED}
    />
  )
}

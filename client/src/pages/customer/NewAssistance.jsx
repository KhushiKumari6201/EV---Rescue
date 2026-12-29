import CustomerComingSoon from '../../components/customer/CustomerComingSoon.jsx'

const PLANNED = [
  'Choose the help you need: towing, flat tyre, battery jump, breakdown or another issue',
  'Select the vehicle that needs help and share your location',
  'See an upfront price calculated by the server before sending the request',
  'Get matched with the nearest available rescue van',
]

// Placeholder for "/customer/assistance/new". The real request form arrives
// with the roadside assistance phase.
export default function CustomerNewAssistance() {
  return (
    <CustomerComingSoon
      icon="siren"
      title="Request roadside help"
      description="Get help for towing, flat tyres, a dead battery or a breakdown. The roadside assistance form is not built yet."
      planned={PLANNED}
    />
  )
}

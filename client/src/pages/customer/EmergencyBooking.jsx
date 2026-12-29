import CustomerNewBooking from './NewBooking.jsx'

// "/customer/bookings/emergency/new" - the Emergency Charging page.
// It reuses the exact same booking form; only the service type is preset
// (and locked) to Emergency so the surcharge is always applied.
export default function CustomerEmergencyBooking() {
  return <CustomerNewBooking emergencyPreset />
}

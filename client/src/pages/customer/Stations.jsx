import CustomerComingSoon from '../../components/customer/CustomerComingSoon.jsx'

const PLANNED = [
  'Browse a Leaflet + OpenStreetMap map of charging points near you',
  'Filter stations by connector type and charging speed',
  'Clearly labelled SAMPLE station data until a real data source is connected',
  'See the straight-line distance from your current location',
]

// Placeholder for "/customer/stations". The map and sample station dataset
// arrive in a later phase and will be labelled as simulated.
export default function CustomerStations() {
  return (
    <CustomerComingSoon
      icon="mapPin"
      title="Charging Stations"
      description="A map of nearby charging points to help you plan ahead. The map is not built yet."
      planned={PLANNED}
      note="The charging station list will be sample data and will be clearly marked as simulated when the map is added."
    />
  )
}

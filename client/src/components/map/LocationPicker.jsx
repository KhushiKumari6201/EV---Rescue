import { useEffect, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet'
import Button from '../Button.jsx'
import FormAlert from '../FormAlert.jsx'
import Icon from '../Icon.jsx'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

// Leaflet's default marker images are referenced by URL, which breaks with
// bundlers - point Leaflet at the imported assets instead.
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
})

// Centre of India, used until a pin is chosen.
const DEFAULT_CENTER = [20.5937, 78.9629]
const DEFAULT_ZOOM = 5
const PIN_ZOOM = 13

// Clicks on the map move the pin; the map also recentres on programmatic pins
// (for example "Use my current location").
function MapEvents({ position, onChange }) {
  const map = useMapEvents({
    click(event) {
      onChange({ lat: event.latlng.lat, lng: event.latlng.lng })
    },
  })

  useEffect(() => {
    if (position) {
      map.setView([position.lat, position.lng], Math.max(map.getZoom(), PIN_ZOOM))
    }
  }, [map, position])

  return null
}

// Leaflet + OpenStreetMap location picker.
// Props: position ({ lat, lng } | null), onChange({ lat, lng }).
// Users can click the map, drag the pin, or press the geolocation button.
// The manual address text lives in the booking form next to this picker.
export default function LocationPicker({ position, onChange }) {
  const [locating, setLocating] = useState(false)
  const [locationError, setLocationError] = useState('')

  function handleUseMyLocation() {
    if (locating) return
    setLocationError('')

    if (!navigator.geolocation) {
      setLocationError('Your browser cannot share your location. Click the map to drop a pin instead.')
      return
    }

    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (geoPosition) => {
        setLocating(false)
        onChange({ lat: geoPosition.coords.latitude, lng: geoPosition.coords.longitude })
      },
      (error) => {
        setLocating(false)
        // Never invent a fallback location - tell the user how to set the pin.
        setLocationError(
          error.code === error.PERMISSION_DENIED
            ? 'Location permission was denied. Allow location access in your browser, or click the map to drop a pin.'
            : 'We could not read your location. Check your connection/GPS, or click the map to drop a pin.',
        )
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    )
  }

  return (
    <div>
      <div className="h-72 w-full overflow-hidden rounded-2xl border border-ev-dark/10 shadow-sm">
        <MapContainer
          center={position ? [position.lat, position.lng] : DEFAULT_CENTER}
          zoom={position ? PIN_ZOOM : DEFAULT_ZOOM}
          scrollWheelZoom
          className="h-full w-full"
          aria-label="Map - click anywhere to place your location pin"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapEvents position={position} onChange={onChange} />
          {position && (
            <Marker
              position={[position.lat, position.lng]}
              draggable
              eventHandlers={{
                dragend(event) {
                  const latlng = event.target.getLatLng()
                  onChange({ lat: latlng.lat, lng: latlng.lng })
                },
              }}
            />
          )}
        </MapContainer>
      </div>

      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleUseMyLocation}
          disabled={locating}
          leftIcon={<Icon name="mapPin" className="h-4 w-4" />}
        >
          {locating ? 'Finding you…' : 'Use my current location'}
        </Button>
        <p className="text-xs text-ev-muted">
          {position
            ? `Pin: ${position.lat.toFixed(5)}, ${position.lng.toFixed(5)} - drag the pin to fine-tune.`
            : 'No pin set yet - click the map, drag the pin, or use your current location.'}
        </p>
      </div>

      <FormAlert>{locationError}</FormAlert>
    </div>
  )
}

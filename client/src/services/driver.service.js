import http from './http.js'

// GET /api/drivers/me - own driver profile (+ user + assigned van).
export async function fetchDriverProfileRequest() {
  const response = await http.get('/drivers/me')
  return response.data.data.driver
}

// PATCH /api/drivers/me/status - toggle online/offline (optional lat/lng).
// Returns the server envelope { message, data: { driver } }.
export async function updateDriverStatusRequest(status, location) {
  const payload = { status }
  if (location) {
    payload.lat = location.lat
    payload.lng = location.lng
  }
  const response = await http.patch('/drivers/me/status', payload)
  return response.data
}

// GET /api/drivers/me/earnings - { dailyEarnings, totalEarnings, ... }.
export async function fetchDriverEarningsRequest() {
  const response = await http.get('/drivers/me/earnings')
  return response.data.data
}

// GET /api/drivers/me/history?status=... - bookings assigned to this driver.
export async function fetchDriverHistoryRequest(status) {
  const query = status && status !== 'All' ? `?status=${encodeURIComponent(status)}` : ''
  const response = await http.get(`/drivers/me/history${query}`)
  return response.data.data.bookings
}

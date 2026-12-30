import http from './http.js'

// POST /api/bookings/estimate - ask the server for a price breakdown.
// Returns the estimate object (requiredKwh, chargingCost, distanceFee,
// emergencySurcharge, gstAmount, totalAmount, vehicle summary, saved: false).
export async function estimatePriceRequest(payload) {
  const response = await http.post('/bookings/estimate', payload)
  return response.data.data.estimate
}

// POST /api/bookings - confirm a booking. The server recalculates the price
// and stores the breakdown snapshot; any client-sent price would be ignored.
// Returns the created public booking.
export async function createBookingRequest(payload) {
  const response = await http.post('/bookings', payload)
  return response.data.data.booking
}

// GET /api/bookings/my?status=Pending - the customer's own bookings.
export async function fetchMyBookingsRequest(status) {
  const query = status && status !== 'All' ? `?status=${encodeURIComponent(status)}` : ''
  const response = await http.get(`/bookings/my${query}`)
  return response.data.data.bookings
}

// GET /api/bookings/:id - one booking (owner / assigned driver / admin only).
export async function fetchBookingRequest(id) {
  const response = await http.get(`/bookings/${id}`)
  return response.data.data.booking
}

// PUT /api/bookings/:id/cancel - cancel while Pending or Accepted.
export async function cancelBookingRequest(id, reason = '') {
  const response = await http.put(`/bookings/${id}/cancel`, { reason })
  return response.data
}

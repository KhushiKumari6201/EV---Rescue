import http from './http.js'

// POST /api/bookings/estimate - ask the server for a price breakdown.
// Phase 7 estimate only: nothing is saved on the server.
// Returns the estimate object (requiredKwh, chargingCost, distanceFee,
// emergencySurcharge, gstAmount, totalAmount, vehicle summary, saved: false).
export async function estimatePriceRequest(payload) {
  const response = await http.post('/bookings/estimate', payload)
  return response.data.data.estimate
}

import http from './http.js'

// POST /api/complaints - send a Help & Support complaint.
// Payload: { category, message, bookingId? }. Returns the server envelope.
export async function createComplaintRequest(payload) {
  const response = await http.post('/complaints', payload)
  return response.data
}

import http from './http.js'

// POST /api/reviews - review the customer's own Completed booking (once).
// Returns { message, review } from the server envelope.
export async function createReviewRequest(payload) {
  const response = await http.post('/reviews', payload)
  return response.data
}

// GET /api/reviews/my - the customer's own reviews, newest first.
export async function fetchMyReviewsRequest() {
  const response = await http.get('/reviews/my')
  return response.data.data.reviews
}

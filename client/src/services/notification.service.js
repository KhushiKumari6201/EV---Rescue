import http from './http.js'

// GET /api/notifications - the logged-in user's notifications.
// Returns { notifications, unreadCount }. (Marking read arrives later.)
export async function fetchNotificationsRequest() {
  const response = await http.get('/notifications')
  return response.data.data
}

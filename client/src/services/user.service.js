import http from './http.js'

// Account endpoints that edit the logged-in user's own profile.
// The Bearer token is attached automatically by services/http.js.

// PUT /api/users/profile -> returns the updated public user.
export async function updateProfileRequest(payload) {
  const response = await http.put('/users/profile', payload)
  return response.data.data.user
}

// PUT /api/users/change-password -> returns the server's confirmation message.
export async function changePasswordRequest(payload) {
  const response = await http.put('/users/change-password', payload)
  return response.data.message
}

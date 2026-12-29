import http from './http.js'

// Thin wrappers around the auth endpoints. Pages never build URLs themselves.
// Each call returns the "data" part of the server's { success, data } reply.

export async function registerRequest(payload) {
  const response = await http.post('/auth/register', payload)
  return response.data.data // { token, user }
}

export async function loginRequest(credentials) {
  const response = await http.post('/auth/login', credentials)
  return response.data.data // { token, user }
}

export async function fetchMe() {
  const response = await http.get('/auth/me')
  return response.data.data.user
}

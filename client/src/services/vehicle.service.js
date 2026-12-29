import http from './http.js'

// GET /api/vehicles - list customer's active vehicles
export async function fetchVehiclesRequest() {
  const response = await http.get('/vehicles')
  return response.data.data.vehicles
}

// POST /api/vehicles - add a vehicle
export async function createVehicleRequest(payload) {
  const response = await http.post('/vehicles', payload)
  return response.data
}

// PUT /api/vehicles/:id - update a vehicle
export async function updateVehicleRequest(id, payload) {
  const response = await http.put(`/vehicles/${id}`, payload)
  return response.data
}

// PATCH /api/vehicles/:id/default - make default
export async function setDefaultVehicleRequest(id) {
  const response = await http.patch(`/vehicles/${id}/default`)
  return response.data
}

// DELETE /api/vehicles/:id - soft delete
export async function deleteVehicleRequest(id) {
  const response = await http.delete(`/vehicles/${id}`)
  return response.data
}

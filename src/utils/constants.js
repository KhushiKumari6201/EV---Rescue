// Shared values used by models, controllers and seed scripts.
export const ROLES = Object.freeze({
  CUSTOMER: 'customer',
  DRIVER: 'driver',
  ADMIN: 'admin',
})

export const USER_ROLES = Object.freeze(Object.values(ROLES))

// Vehicle body types a customer can save in their garage (Phase 6).
export const VEHICLE_TYPES = Object.freeze(['car', 'bike', 'scooter', 'auto'])

// Connector types offered when adding a vehicle (Phase 6).
export const CONNECTOR_TYPES = Object.freeze([
  'CCS2',
  'Type2',
  'CHAdeMO',
  'GB-T',
  'Bharat DC-001',
  'other',
])

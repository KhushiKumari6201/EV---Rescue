// Explicit list of vehicle fields we allow back to the browser.
// Building the response by hand keeps internal fields (__v, owner, isActive) out.
export default function toPublicVehicle(vehicle) {
  return {
    id: vehicle._id.toString(),
    vehicleType: vehicle.vehicleType,
    brand: vehicle.brand,
    model: vehicle.model,
    batteryCapacityKwh: vehicle.batteryCapacityKwh,
    connectorType: vehicle.connectorType,
    plateNumber: vehicle.plateNumber,
    isDefault: vehicle.isDefault,
    createdAt: vehicle.createdAt,
    updatedAt: vehicle.updatedAt,
  }
}

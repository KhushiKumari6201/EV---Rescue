import mongoose from 'mongoose'
import Vehicle from '../models/Vehicle.js'
import ApiError from '../utils/ApiError.js'
import asyncHandler from '../utils/asyncHandler.js'
import toPublicVehicle from '../utils/publicVehicle.js'

const VEHICLE_NOT_FOUND_MESSAGE = 'Vehicle not found.'
const PLATE_TAKEN_MESSAGE = 'A vehicle with this number plate already exists.'

// Every query below includes owner: req.user._id, so a customer can never read
// or change someone else's vehicle. Another user's id simply looks "not found".
async function findOwnVehicle(req) {
  const { id } = req.params

  // A malformed id can never match a real vehicle - answer 404 like any other miss.
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(404, VEHICLE_NOT_FOUND_MESSAGE, undefined, 'VEHICLE_NOT_FOUND')
  }

  const vehicle = await Vehicle.findOne({ _id: id, owner: req.user._id, isActive: true })
  if (!vehicle) {
    throw new ApiError(404, VEHICLE_NOT_FOUND_MESSAGE, undefined, 'VEHICLE_NOT_FOUND')
  }
  return vehicle
}

// Number plates are unique among active vehicles. The unique index in MongoDB
// still protects against two requests passing this check at the same moment.
async function assertPlateAvailable(plateNumber, excludeId = null) {
  const query = { plateNumber, isActive: true }
  if (excludeId) query._id = { $ne: excludeId } // allow saving a vehicle without changing its plate

  const taken = await Vehicle.exists(query)
  if (taken) {
    throw new ApiError(
      409,
      PLATE_TAKEN_MESSAGE,
      [{ field: 'plateNumber', message: PLATE_TAKEN_MESSAGE }],
      'DUPLICATE_VALUE',
    )
  }
}

// Make one vehicle the customer's only default: clear the flag on the others
// first, then set it on this vehicle.
async function makeDefault(vehicle) {
  await Vehicle.updateMany(
    { owner: vehicle.owner, isActive: true, isDefault: true, _id: { $ne: vehicle._id } },
    { $set: { isDefault: false } },
  )
  if (!vehicle.isDefault) {
    vehicle.isDefault = true
    await vehicle.save()
  }
}

// GET /api/vehicles - the logged-in customer's active vehicles.
// Default vehicle first, then newest first.
export const listVehicles = asyncHandler(async (req, res) => {
  const vehicles = await Vehicle.find({ owner: req.user._id, isActive: true }).sort({
    isDefault: -1,
    createdAt: -1,
  })

  res.status(200).json({
    success: true,
    data: { vehicles: vehicles.map(toPublicVehicle) },
  })
})

// GET /api/vehicles/:id - one of the customer's own active vehicles.
export const getVehicle = asyncHandler(async (req, res) => {
  const vehicle = await findOwnVehicle(req)

  res.status(200).json({
    success: true,
    data: { vehicle: toPublicVehicle(vehicle) },
  })
})

// POST /api/vehicles - add a vehicle to the logged-in customer's garage.
// The first vehicle (or the one marked isDefault) becomes the default.
export const createVehicle = asyncHandler(async (req, res) => {
  const { vehicleType, brand, model, batteryCapacityKwh, connectorType, plateNumber } = req.body
  const wantsDefault = req.body.isDefault === true

  await assertPlateAvailable(plateNumber)

  // Count first so the very first active vehicle becomes the default automatically.
  const activeCount = await Vehicle.countDocuments({ owner: req.user._id, isActive: true })
  const shouldBeDefault = wantsDefault || activeCount === 0

  // "owner" always comes from the token, never from the request body.
  const vehicle = await Vehicle.create({
    owner: req.user._id,
    vehicleType,
    brand,
    model,
    batteryCapacityKwh,
    connectorType,
    plateNumber,
    isDefault: false, // switched on below once the row exists
  })

  if (shouldBeDefault) await makeDefault(vehicle)

  res.status(201).json({
    success: true,
    message: shouldBeDefault ? 'Vehicle added and set as your default.' : 'Vehicle added.',
    data: { vehicle: toPublicVehicle(vehicle) },
  })
})

// PUT /api/vehicles/:id - update one of the customer's own active vehicles.
export const updateVehicle = asyncHandler(async (req, res) => {
  const vehicle = await findOwnVehicle(req)
  const { vehicleType, brand, model, batteryCapacityKwh, connectorType, plateNumber } = req.body

  if (plateNumber !== vehicle.plateNumber) {
    await assertPlateAvailable(plateNumber, vehicle._id)
  }

  // The garage always keeps one default vehicle. To change it, mark another
  // vehicle as default (PATCH /:id/default) instead of clearing this one.
  if (req.body.isDefault === false && vehicle.isDefault) {
    throw new ApiError(
      422,
      'Please check the highlighted fields and try again.',
      [
        {
          field: 'isDefault',
          message: 'At least one vehicle must stay your default. Make another vehicle the default first.',
        },
      ],
      'VALIDATION_ERROR',
    )
  }

  vehicle.vehicleType = vehicleType
  vehicle.brand = brand
  vehicle.model = model
  vehicle.batteryCapacityKwh = batteryCapacityKwh
  vehicle.connectorType = connectorType
  vehicle.plateNumber = plateNumber
  await vehicle.save()

  if (req.body.isDefault === true) await makeDefault(vehicle)

  res.status(200).json({
    success: true,
    message: 'Vehicle updated successfully.',
    data: { vehicle: toPublicVehicle(vehicle) },
  })
})

// PATCH /api/vehicles/:id/default - make this vehicle the customer's default.
export const setDefaultVehicle = asyncHandler(async (req, res) => {
  const vehicle = await findOwnVehicle(req)
  await makeDefault(vehicle)

  res.status(200).json({
    success: true,
    message: `${vehicle.brand} ${vehicle.model} is now your default vehicle.`,
    data: { vehicle: toPublicVehicle(vehicle) },
  })
})

// DELETE /api/vehicles/:id - soft delete (isActive: false).
// If the default vehicle is removed, the newest remaining vehicle takes over.
export const deleteVehicle = asyncHandler(async (req, res) => {
  const vehicle = await findOwnVehicle(req)
  const wasDefault = vehicle.isDefault

  vehicle.isActive = false
  vehicle.isDefault = false
  await vehicle.save()

  let newDefault = null
  if (wasDefault) {
    newDefault = await Vehicle.findOneAndUpdate(
      { owner: req.user._id, isActive: true, _id: { $ne: vehicle._id } },
      { $set: { isDefault: true } },
      { sort: { createdAt: -1 }, returnDocument: 'after' },
    )
  }

  res.status(200).json({
    success: true,
    message: newDefault
      ? `${newDefault.brand} ${newDefault.model} is now your default vehicle.`
      : 'Vehicle deleted.',
    data: { defaultVehicleId: newDefault ? newDefault._id.toString() : null },
  })
})

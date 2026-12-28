import mongoose from 'mongoose'
import { CONNECTOR_TYPES, VEHICLE_TYPES } from '../utils/constants.js'
import { PLATE_NUMBER_PATTERN, normalizePlateNumber } from '../utils/plateNumber.js'

const vehicleSchema = new mongoose.Schema(
  {
    // The customer who owns this vehicle. Always set from the logged-in user.
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Vehicle owner is required.'],
      index: true,
    },
    vehicleType: {
      type: String,
      required: [true, 'Vehicle type is required.'],
      enum: {
        values: [...VEHICLE_TYPES],
        message: 'Vehicle type must be car, bike, scooter or auto.',
      },
    },
    brand: {
      type: String,
      required: [true, 'Brand is required.'],
      trim: true,
      minlength: [2, 'Brand must be at least 2 characters.'],
      maxlength: [40, 'Brand must be 40 characters or fewer.'],
    },
    model: {
      type: String,
      required: [true, 'Model is required.'],
      trim: true,
      minlength: [1, 'Model is required.'],
      maxlength: [40, 'Model must be 40 characters or fewer.'],
    },
    batteryCapacityKwh: {
      type: Number,
      required: [true, 'Battery capacity is required.'],
      min: [0.5, 'Battery capacity must be at least 0.5 kWh.'],
      max: [300, 'Battery capacity must be 300 kWh or less.'],
    },
    connectorType: {
      type: String,
      required: [true, 'Connector type is required.'],
      enum: {
        values: [...CONNECTOR_TYPES],
        message: 'Connector type must be one of CCS2, Type2, CHAdeMO, GB-T, Bharat DC-001 or other.',
      },
    },
    plateNumber: {
      type: String,
      required: [true, 'Number plate is required.'],
      trim: true,
      set: normalizePlateNumber, // store "MH12AB1234" even if the user typed spaces
      validate: {
        validator: (value) => PLATE_NUMBER_PATTERN.test(value),
        message: 'Enter a valid number plate (6-15 letters/digits, e.g. MH12AB1234).',
      },
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
    // "Delete" in the app is a soft delete: the row stays for future booking
    // history, but inactive vehicles are hidden and can no longer be used.
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
    toJSON: {
      transform(_doc, returned) {
        delete returned.__v
        return returned
      },
    },
  },
)

// Fast lookup of one customer's active vehicles (the main list query).
vehicleSchema.index({ owner: 1, isActive: 1 })

// A number plate can only belong to one ACTIVE vehicle. Because of the partial
// filter, a soft-deleted vehicle frees its plate, so it can be added again.
vehicleSchema.index(
  { plateNumber: 1 },
  { unique: true, partialFilterExpression: { isActive: true } },
)

export default mongoose.model('Vehicle', vehicleSchema)

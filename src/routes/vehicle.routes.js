import { Router } from 'express'
import { body } from 'express-validator'
import {
  createVehicle,
  deleteVehicle,
  getVehicle,
  listVehicles,
  setDefaultVehicle,
  updateVehicle,
} from '../controllers/vehicle.controller.js'
import { protect } from '../middleware/auth.middleware.js'
import { authorize } from '../middleware/role.middleware.js'
import { validate } from '../middleware/validate.middleware.js'
import { CONNECTOR_TYPES, ROLES, VEHICLE_TYPES } from '../utils/constants.js'
import { PLATE_NUMBER_PATTERN, normalizePlateNumber } from '../utils/plateNumber.js'

const router = Router()

// Every vehicle route needs a logged-in CUSTOMER. "protect" checks the JWT,
// "authorize" blocks drivers/admins, and the controller limits every query to
// owner = req.user._id - so customers can only ever touch their own vehicles.
const customerOnly = [protect, authorize(ROLES.CUSTOMER)]

// Fields the server sets itself. Reject them if a request tries to send them.
const rejectServerFields = [
  body('owner').custom((_value, { req }) => {
    if (req.body?.owner !== undefined) {
      throw new Error('Vehicle owner is set from your login and cannot be changed.')
    }
    return true
  }),
  body('isActive').custom((_value, { req }) => {
    if (req.body?.isActive !== undefined) {
      throw new Error('Vehicle active status cannot be changed here.')
    }
    return true
  }),
]

// Rules shared by POST /api/vehicles and PUT /api/vehicles/:id.
const vehicleValidation = [
  ...rejectServerFields,
  body('vehicleType')
    .exists({ values: 'falsy' })
    .withMessage('Vehicle type is required.')
    .bail()
    .isString()
    .withMessage('Vehicle type must be text.')
    .bail()
    .isIn(VEHICLE_TYPES)
    .withMessage('Vehicle type must be car, bike, scooter or auto.'),
  body('brand')
    .exists({ values: 'falsy' })
    .withMessage('Brand is required.')
    .bail()
    .isString()
    .withMessage('Brand must be text.')
    .bail()
    .trim()
    .isLength({ min: 2, max: 40 })
    .withMessage('Brand must be 2 to 40 characters long.'),
  body('model')
    .exists({ values: 'falsy' })
    .withMessage('Model is required.')
    .bail()
    .isString()
    .withMessage('Model must be text.')
    .bail()
    .trim()
    .isLength({ min: 1, max: 40 })
    .withMessage('Model must be 1 to 40 characters long.'),
  body('batteryCapacityKwh')
    .exists({ values: 'falsy' })
    .withMessage('Battery capacity is required.')
    .bail()
    .custom((value) => {
      // Accept numbers (or numeric text from a form) from 0.5 to 300 kWh.
      if (typeof value === 'boolean' || value === null || typeof value === 'object') return false
      const amount = Number(value)
      return Number.isFinite(amount) && amount >= 0.5 && amount <= 300
    })
    .withMessage('Battery capacity must be a number between 0.5 and 300 kWh.')
    .bail()
    .customSanitizer((value) => Number(value)),
  body('connectorType')
    .exists({ values: 'falsy' })
    .withMessage('Connector type is required.')
    .bail()
    .isString()
    .withMessage('Connector type must be text.')
    .bail()
    .isIn(CONNECTOR_TYPES)
    .withMessage('Connector type must be one of CCS2, Type2, CHAdeMO, GB-T, Bharat DC-001 or other.'),
  body('plateNumber')
    .exists({ values: 'falsy' })
    .withMessage('Number plate is required.')
    .bail()
    .isString()
    .withMessage('Number plate must be text.')
    .bail()
    .customSanitizer(normalizePlateNumber)
    .matches(PLATE_NUMBER_PATTERN)
    .withMessage('Enter a valid number plate (6-15 letters/digits, e.g. MH12AB1234).'),
  body('isDefault')
    .optional()
    .custom((value) => typeof value === 'boolean')
    .withMessage('isDefault must be true or false.'),
]

// CRUD for the logged-in customer's own vehicles.
router.get('/', customerOnly, listVehicles)
router.post('/', customerOnly, vehicleValidation, validate, createVehicle)
router.get('/:id', customerOnly, getVehicle)
router.put('/:id', customerOnly, vehicleValidation, validate, updateVehicle)
router.patch('/:id/default', customerOnly, setDefaultVehicle)
router.delete('/:id', customerOnly, deleteVehicle)

export default router

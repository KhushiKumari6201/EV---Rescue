// Common Indian EV brands, models, battery sizes and connector types
// for the Add / Edit Vehicle quick-fill dropdown dataset.
export const POPULAR_INDIAN_EVS = [
  {
    brand: 'Tata',
    model: 'Nexon EV',
    vehicleType: 'car',
    batteryCapacityKwh: 40.5,
    connectorType: 'CCS2',
  },
  {
    brand: 'Tata',
    model: 'Punch EV',
    vehicleType: 'car',
    batteryCapacityKwh: 35,
    connectorType: 'CCS2',
  },
  {
    brand: 'Tata',
    model: 'Tiago EV',
    vehicleType: 'car',
    batteryCapacityKwh: 24,
    connectorType: 'CCS2',
  },
  {
    brand: 'MG',
    model: 'ZS EV',
    vehicleType: 'car',
    batteryCapacityKwh: 50.3,
    connectorType: 'CCS2',
  },
  {
    brand: 'MG',
    model: 'Comet EV',
    vehicleType: 'car',
    batteryCapacityKwh: 17.3,
    connectorType: 'GB-T',
  },
  {
    brand: 'Mahindra',
    model: 'XUV400 EV',
    vehicleType: 'car',
    batteryCapacityKwh: 39.4,
    connectorType: 'CCS2',
  },
  {
    brand: 'BYD',
    model: 'Atto 3',
    vehicleType: 'car',
    batteryCapacityKwh: 60.48,
    connectorType: 'CCS2',
  },
  {
    brand: 'Hyundai',
    model: 'Ioniq 5',
    vehicleType: 'car',
    batteryCapacityKwh: 72.6,
    connectorType: 'CCS2',
  },
  {
    brand: 'Ather',
    model: '450X',
    vehicleType: 'scooter',
    batteryCapacityKwh: 3.7,
    connectorType: 'Type2',
  },
  {
    brand: 'Ola',
    model: 'S1 Pro',
    vehicleType: 'scooter',
    batteryCapacityKwh: 4,
    connectorType: 'Type2',
  },
  {
    brand: 'TVS',
    model: 'iQube',
    vehicleType: 'scooter',
    batteryCapacityKwh: 3.4,
    connectorType: 'Type2',
  },
  {
    brand: 'Bajaj',
    model: 'Chetak',
    vehicleType: 'scooter',
    batteryCapacityKwh: 3.2,
    connectorType: 'Type2',
  },
  {
    brand: 'Revolt',
    model: 'RV400',
    vehicleType: 'bike',
    batteryCapacityKwh: 3.24,
    connectorType: 'Type2',
  },
  {
    brand: 'Altigreen',
    model: 'neEV',
    vehicleType: 'auto',
    batteryCapacityKwh: 11,
    connectorType: 'Bharat DC-001',
  },
]

export const VEHICLE_TYPE_OPTIONS = [
  { value: 'car', label: 'Car' },
  { value: 'scooter', label: 'Scooter' },
  { value: 'bike', label: 'Motorcycle' },
  { value: 'auto', label: 'Three-Wheeler / Auto' },
]

export const CONNECTOR_TYPE_OPTIONS = [
  { value: 'CCS2', label: 'CCS2 (DC Fast)' },
  { value: 'Type2', label: 'Type2 AC' },
  { value: 'CHAdeMO', label: 'CHAdeMO (DC)' },
  { value: 'GB-T', label: 'GB-T' },
  { value: 'Bharat DC-001', label: 'Bharat DC-001' },
  { value: 'other', label: 'Other / Custom' },
]

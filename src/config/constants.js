/** @module config/constants — Magic numbers and lookup tables extracted from business logic */

export const PERSONAL_PLANT_LIMIT = 4;
export const TENT_SQFT = 16;
export const BASE_SETUP_COST = 800;
export const COST_PER_PLANT = 120;
export const TENT_COST = 400;
export const WATT_COST_FACTOR = 0.8;
export const POWER_RATE_CAD = 0.14;
export const LIGHT_HOURS_PER_DAY = 18;
export const DAYS_PER_MONTH = 30;
export const WATTS_TO_KW = 1000;
export const CIRCUIT_CAPACITY_WATTS = 1800;
export const GRAMS_PER_JAR = 40;
export const MONTHLY_CONSUMABLE_COST = 80;
export const DIY_SAVINGS_MULTIPLIER = 0.65;
export const RETAIL_MARKUP = 1.05;
export const WEEKS_PER_YEAR = 52;
export const HARVEST_CYCLE_WEEKS = 10;

/** @type {Record<string, number>} */
export const WATTS_PER_SQFT = {
  led: 35,
  hps: 50,
  cmh: 40,
  t5: 20
};

/** @type {Record<string, number>} */
export const YIELD_PER_PLANT_SOG = 25;

/** Yield per plant by pot size threshold (gallons) */
export const YIELD_THRESHOLDS = [
  { maxGallons: 3, gramsPerPlant: 50 },
  { maxGallons: 5, gramsPerPlant: 75 },
  { maxGallons: Infinity, gramsPerPlant: 120 }
];

/** Sqft per plant when not using SOG */
export const SQFT_THRESHOLDS = [
  { maxGallons: 3, sqft: 2 },
  { maxGallons: 5, sqft: 4 },
  { maxGallons: Infinity, sqft: 6 }
];

/** Reservoir sizing: liters per plant, rounded up to nearest bucket */
export const LITERS_PER_PLANT = 10;
export const RESERVOIR_ROUND_TO = 50;

/** Selectable tent sizes with dimensions */
export const TENT_SIZE_OPTIONS = [
  { id: '2x2', label: '2x2 ft', sqft: 4, widthFt: 2, depthFt: 2 },
  { id: '2x4', label: '2x4 ft', sqft: 8, widthFt: 2, depthFt: 4 },
  { id: '3x3', label: '3x3 ft', sqft: 9, widthFt: 3, depthFt: 3 },
  { id: '4x4', label: '4x4 ft', sqft: 16, widthFt: 4, depthFt: 4 },
  { id: '4x8', label: '4x8 ft', sqft: 32, widthFt: 4, depthFt: 8 },
  { id: '5x5', label: '5x5 ft', sqft: 25, widthFt: 5, depthFt: 5 },
  { id: '5x10', label: '5x10 ft', sqft: 50, widthFt: 5, depthFt: 10 },
  { id: '10x10', label: '10x10 ft', sqft: 100, widthFt: 10, depthFt: 10 },
  { id: '10x20', label: '10x20 ft', sqft: 200, widthFt: 10, depthFt: 20 },
  { id: 'auto', label: 'Auto (calculate from plants)', sqft: 0, widthFt: 0, depthFt: 0 }
];

/** Minimum reservoir liters per unique strain group */
export const MIN_RESERVOIR_PER_STRAIN = 20;

/** @type {Array<{maxPlants: number, size: string, layout: string, leds: string}>} */
export const TENT_CONFIGS = [
  { maxPlants: 4, size: '4x4 ft (single tent)', layout: 'Single tent, veg + flower same space', leds: '1 x HLG 350R' },
  { maxPlants: 8, size: '4x4 ft (x2)', layout: 'Tent A: veg, Tent B: flower', leds: '1 x HLG 350R per tent' },
  { maxPlants: 16, size: '4x4 ft (x2) or 4x8 ft (x1)', layout: 'Perpetual: split veg/flower', leds: '1 x HLG 650R per 4x4' },
  { maxPlants: 24, size: '4x8 ft (x2)', layout: 'Perpetual: 12 veg / 12 flower', leds: '2 x HLG 650R per tent' },
  { maxPlants: 36, size: '5x10 ft (x2)', layout: 'Perpetual: 18 veg / 18 flower', leds: '3 x HLG 650R per tent' },
  { maxPlants: 50, size: '10x10 ft (x2)', layout: 'Dedicated veg room + flower room', leds: '4 x HLG 650R per room' },
  { maxPlants: 75, size: '10x20 ft rooms', layout: 'Commercial veg/flower rooms', leds: '6-8 x HLG 1000R' },
  { maxPlants: Infinity, size: '20x20 ft+ commercial rooms', layout: 'Full commercial facility design required', leds: 'Custom fixture layout' }
];

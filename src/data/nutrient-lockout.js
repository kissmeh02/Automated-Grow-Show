/**
 * @module data/nutrient-lockout — pH-availability curves per nutrient element.
 *
 * Each element has an optimal pH range where uptake is maximized.
 * Outside these ranges, nutrients precipitate or become chemically
 * unavailable regardless of concentration (lockout).
 *
 * Data sourced from Mulder's Chart / standard hydroponic references.
 * Availability is 0.0–1.0 (fraction of max uptake).
 */

/**
 * @typedef {Object} LockoutEntry
 * @property {string} element - Chemical element/compound name
 * @property {string} symbol - Element symbol
 * @property {'macro'|'secondary'|'micro'} category
 * @property {{min: number, max: number}} optimalPh - Full availability range
 * @property {{min: number, max: number}} acceptablePh - Reduced but usable range
 * @property {string} lockoutSymptom - What deficiency looks like
 */

/** @type {LockoutEntry[]} */
export const NUTRIENT_LOCKOUT_MAP = [
  // ── MACRONUTRIENTS ──
  {
    element: 'Nitrogen', symbol: 'N', category: 'macro',
    optimalPh: { min: 5.5, max: 6.5 },
    acceptablePh: { min: 5.0, max: 7.0 },
    lockoutSymptom: 'Lower leaf yellowing, stunted growth'
  },
  {
    element: 'Phosphorus', symbol: 'P', category: 'macro',
    optimalPh: { min: 5.5, max: 6.5 },
    acceptablePh: { min: 5.0, max: 7.0 },
    lockoutSymptom: 'Purple stems, dark leaves, poor flowering'
  },
  {
    element: 'Potassium', symbol: 'K', category: 'macro',
    optimalPh: { min: 5.5, max: 6.5 },
    acceptablePh: { min: 5.0, max: 7.0 },
    lockoutSymptom: 'Brown leaf edges, weak stems, poor bud density'
  },

  // ── SECONDARY ──
  {
    element: 'Calcium', symbol: 'Ca', category: 'secondary',
    optimalPh: { min: 5.8, max: 6.5 },
    acceptablePh: { min: 5.4, max: 7.0 },
    lockoutSymptom: 'Brown spots on new growth, curled tips'
  },
  {
    element: 'Magnesium', symbol: 'Mg', category: 'secondary',
    optimalPh: { min: 5.8, max: 6.5 },
    acceptablePh: { min: 5.5, max: 7.0 },
    lockoutSymptom: 'Interveinal yellowing on older leaves'
  },
  {
    element: 'Sulfur', symbol: 'S', category: 'secondary',
    optimalPh: { min: 5.5, max: 6.5 },
    acceptablePh: { min: 5.0, max: 7.5 },
    lockoutSymptom: 'Light green new growth, slow development'
  },

  // ── MICRONUTRIENTS ──
  {
    element: 'Iron', symbol: 'Fe', category: 'micro',
    optimalPh: { min: 5.0, max: 6.0 },
    acceptablePh: { min: 4.5, max: 6.5 },
    lockoutSymptom: 'Interveinal chlorosis on new growth'
  },
  {
    element: 'Manganese', symbol: 'Mn', category: 'micro',
    optimalPh: { min: 5.0, max: 6.0 },
    acceptablePh: { min: 4.5, max: 6.5 },
    lockoutSymptom: 'Brown specks between veins, necrotic spots'
  },
  {
    element: 'Zinc', symbol: 'Zn', category: 'micro',
    optimalPh: { min: 5.0, max: 6.5 },
    acceptablePh: { min: 4.5, max: 7.0 },
    lockoutSymptom: 'Tiny new leaves, interveinal chlorosis'
  },
  {
    element: 'Copper', symbol: 'Cu', category: 'micro',
    optimalPh: { min: 5.0, max: 6.0 },
    acceptablePh: { min: 4.5, max: 6.5 },
    lockoutSymptom: 'Wilting leaf tips, dark blue-green leaves'
  },
  {
    element: 'Boron', symbol: 'B', category: 'micro',
    optimalPh: { min: 5.0, max: 6.5 },
    acceptablePh: { min: 4.5, max: 7.0 },
    lockoutSymptom: 'Hollow stems, stunted root tips, brown new growth'
  },
  {
    element: 'Molybdenum', symbol: 'Mo', category: 'micro',
    optimalPh: { min: 6.0, max: 7.0 },
    acceptablePh: { min: 5.5, max: 7.5 },
    lockoutSymptom: 'Leaf cupping, marginal scorch resembling N deficiency'
  }
];

/**
 * Calculate nutrient availability at a given pH.
 * Returns 1.0 if within optimal range, scales linearly to 0.0
 * at the edges of acceptable range, 0.0 outside.
 * @param {LockoutEntry} entry
 * @param {number} ph
 * @returns {number} 0.0–1.0 availability fraction
 */
export function calcAvailability(entry, ph) {
  const { optimalPh, acceptablePh } = entry;

  if (ph >= optimalPh.min && ph <= optimalPh.max) return 1.0;

  if (ph < acceptablePh.min || ph > acceptablePh.max) return 0.0;

  if (ph < optimalPh.min) {
    return (ph - acceptablePh.min) / (optimalPh.min - acceptablePh.min);
  }

  return (acceptablePh.max - ph) / (acceptablePh.max - optimalPh.max);
}

/**
 * Find all elements locked out at a given pH.
 * @param {number} ph
 * @param {number} [threshold=0.5] - Below this availability = locked out
 * @returns {LockoutEntry[]}
 */
export function findLockedOutElements(ph, threshold = 0.5) {
  return NUTRIENT_LOCKOUT_MAP.filter(e => calcAvailability(e, ph) < threshold);
}

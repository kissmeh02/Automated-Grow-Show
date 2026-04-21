/**
 * @module calculators/dosing-cost — Pure functions for nutrient cost estimation.
 * All calculations are deterministic and side-effect-free.
 */

const HOURS_PER_MONTH = 730;
const ML_PER_LITRE = 1000;

/** @type {Record<string, number>} Retail price per litre in CAD */
export const NUTRIENT_PRICES_CAD = {
  'FloraMicro':  25,
  'FloraGro':    22,
  'FloraBloom':  22,
  'CaliMagic':   18,
  'KoolBloom':   30,
  'pHDown':      12,
  'pHUp':        12,
};

/**
 * @typedef {Object} DoseResult
 * @property {Record<string, number>} mlPerPump - ml dispensed per nutrient channel
 */

/**
 * Calculate nutrient cost for a single dose event.
 * @param {DoseResult} dose                   - Dose with mlPerPump map
 * @param {Record<string, number>} prices     - Price-per-litre map (e.g. NUTRIENT_PRICES_CAD)
 * @returns {number} Cost in dollars for this dose
 */
export function calcNutrientCostPerDose(dose, prices) {
  let total = 0;
  for (const [nutrient, ml] of Object.entries(dose.mlPerPump)) {
    const pricePerL = prices[nutrient] ?? 0;
    total += (ml / ML_PER_LITRE) * pricePerL;
  }
  return Math.round(total * 10000) / 10000;
}

/**
 * Calculate monthly nutrient cost based on dosing interval.
 * @param {DoseResult} dose                - Single dose result
 * @param {number} dosingIntervalHours     - Hours between doses
 * @param {Record<string, number>} prices  - Price-per-litre map
 * @returns {number} Monthly cost in dollars
 */
export function calcMonthlyCost(dose, dosingIntervalHours, prices) {
  const dosesPerMonth = HOURS_PER_MONTH / dosingIntervalHours;
  const costPerDose = calcNutrientCostPerDose(dose, prices);
  return Math.round(costPerDose * dosesPerMonth * 100) / 100;
}

/**
 * Calculate total nutrient cost for an entire grow cycle.
 * @param {{dose: DoseResult, durationDays: number, dosingIntervalHours: number}[]} schedule
 *   Array of stages, each with a dose, duration, and interval.
 * @param {Record<string, number>} prices - Price-per-litre map
 * @returns {number} Total cycle cost in dollars
 */
export function calcCycleCost(schedule, prices) {
  let total = 0;
  for (const stage of schedule) {
    const dosesInStage = (stage.durationDays * 24) / stage.dosingIntervalHours;
    const costPerDose = calcNutrientCostPerDose(stage.dose, prices);
    total += costPerDose * dosesInStage;
  }
  return Math.round(total * 100) / 100;
}

/** @module calculators/metrics — Pure calculation functions for grow metrics */

import {
  TENT_SQFT,
  BASE_SETUP_COST,
  COST_PER_PLANT,
  TENT_COST,
  WATT_COST_FACTOR,
  POWER_RATE_CAD,
  LIGHT_HOURS_PER_DAY,
  DAYS_PER_MONTH,
  WATTS_TO_KW,
  WATTS_PER_SQFT,
  YIELD_PER_PLANT_SOG,
  YIELD_THRESHOLDS,
  SQFT_THRESHOLDS,
  LITERS_PER_PLANT,
  RESERVOIR_ROUND_TO,
  TENT_CONFIGS,
  TENT_SIZE_OPTIONS
} from '../config/constants.js';

/**
 * Calculate all grow metrics from plant count and configuration state.
 * @param {number} plantCount - Number of plants
 * @param {{style: string, potSize: number, light: string, tentSize?: string}} state - Grow configuration
 * @returns {{tents: number, totalSqft: number, totalWatts: number, estYield: number, resVol: number, weeks: number, baseCost: number, powerMo: number}}
 */
export function calcMetrics(plantCount, state) {
  const selectedTent = state.tentSize && state.tentSize !== 'auto'
    ? TENT_SIZE_OPTIONS.find(t => t.id === state.tentSize)
    : null;

  let totalSqft;
  let tents;

  if (selectedTent) {
    const tentSqft = selectedTent.sqft;
    const tentMultiplier = state.style === 'perpetual' ? 2 : 1;
    tents = tentMultiplier;
    totalSqft = tentSqft * tents;
  } else {
    const sqftPerPlant = state.style === 'sog'
      ? 1
      : SQFT_THRESHOLDS.find(t => state.potSize <= t.maxGallons).sqft;
    totalSqft = plantCount * sqftPerPlant;
    const tentMultiplier = state.style === 'perpetual' ? 0.5 : 1;
    tents = Math.ceil(totalSqft / (TENT_SQFT * tentMultiplier));
  }

  const wattsPerSqft = WATTS_PER_SQFT[state.light] || 35;
  const totalWatts = Math.round(totalSqft * wattsPerSqft / 100) * 100;

  const yieldPerPlant = state.style === 'sog'
    ? YIELD_PER_PLANT_SOG
    : YIELD_THRESHOLDS.find(t => state.potSize <= t.maxGallons).gramsPerPlant;

  const estYield = plantCount * yieldPerPlant;

  const resVol = Math.ceil(plantCount * LITERS_PER_PLANT / RESERVOIR_ROUND_TO)
    * RESERVOIR_ROUND_TO;

  const weeks = state.style === 'auto' ? 10 : 18;

  const baseCost = Math.round(
    BASE_SETUP_COST
    + plantCount * COST_PER_PLANT
    + tents * TENT_COST
    + totalWatts * WATT_COST_FACTOR
  );

  const powerMo = Math.round(
    totalWatts * LIGHT_HOURS_PER_DAY * DAYS_PER_MONTH / WATTS_TO_KW * POWER_RATE_CAD
  );

  return { tents, totalSqft, totalWatts, estYield, resVol, weeks, baseCost, powerMo };
}

/**
 * Look up the recommended tent configuration for a given plant count.
 * @param {number} plantCount - Number of plants
 * @returns {{size: string, layout: string, leds: string}}
 */
export function getTentConfig(plantCount) {
  return TENT_CONFIGS.find(c => plantCount <= c.maxPlants)
    || TENT_CONFIGS[TENT_CONFIGS.length - 1];
}

/** @module config/i18n — Internationalization unit/currency configuration */

/**
 * @typedef {Object} UnitSystem
 * @property {string} id
 * @property {string} name
 * @property {string} volume - 'L' or 'gal'
 * @property {string} temp - 'C' or 'F'
 * @property {string} length - 'cm' or 'in'
 * @property {string} area - 'sqft' or 'sqm'
 * @property {string} weight - 'g' or 'oz'
 * @property {string} currency - 'CAD', 'USD', 'EUR', 'GBP'
 * @property {string} currencySymbol
 */

/** @type {Record<string, UnitSystem>} */
export const UNIT_SYSTEMS = {
  metric_cad: {
    id: 'metric_cad', name: 'Metric (Canada)',
    volume: 'L', temp: 'C', length: 'cm', area: 'sqft', weight: 'g',
    currency: 'CAD', currencySymbol: '$'
  },
  metric_usd: {
    id: 'metric_usd', name: 'Metric (US)',
    volume: 'L', temp: 'F', length: 'cm', area: 'sqft', weight: 'g',
    currency: 'USD', currencySymbol: '$'
  },
  imperial_usd: {
    id: 'imperial_usd', name: 'Imperial (US)',
    volume: 'gal', temp: 'F', length: 'in', area: 'sqft', weight: 'oz',
    currency: 'USD', currencySymbol: '$'
  },
  metric_eur: {
    id: 'metric_eur', name: 'Metric (EU)',
    volume: 'L', temp: 'C', length: 'cm', area: 'sqm', weight: 'g',
    currency: 'EUR', currencySymbol: '€'
  },
  metric_gbp: {
    id: 'metric_gbp', name: 'Metric (UK)',
    volume: 'L', temp: 'C', length: 'cm', area: 'sqm', weight: 'g',
    currency: 'GBP', currencySymbol: '£'
  }
};

/** Conversion functions */
export function litersToGallons(l) { return Math.round(l * 0.264172 * 100) / 100; }
export function gallonsToLiters(g) { return Math.round(g * 3.78541 * 100) / 100; }
export function celsiusToFahrenheit(c) { return Math.round(c * 9 / 5 + 32); }
export function fahrenheitToCelsius(f) { return Math.round((f - 32) * 5 / 9); }
export function sqftToSqm(sqft) { return Math.round(sqft * 0.0929 * 100) / 100; }
export function gramsToOz(g) { return Math.round(g * 0.035274 * 100) / 100; }
export function cmToInches(cm) { return Math.round(cm * 0.393701 * 100) / 100; }

/** Currency exchange rates (approximate, for display only) */
export const EXCHANGE_RATES = {
  CAD: 1.0,
  USD: 0.74,
  EUR: 0.68,
  GBP: 0.58
};

/**
 * Convert a CAD price to target currency.
 * @param {number} cadAmount
 * @param {string} targetCurrency
 * @returns {number}
 */
export function convertCurrency(cadAmount, targetCurrency) {
  const rate = EXCHANGE_RATES[targetCurrency] || 1.0;
  return Math.round(cadAmount * rate);
}

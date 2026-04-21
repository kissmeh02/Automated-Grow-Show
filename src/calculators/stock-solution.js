/**
 * @module calculators/stock-solution — Concentrate dilution math.
 * Growers pre-mix concentrated stock solutions in smaller tanks,
 * then pumps draw from stock (not raw bottles) for finer control.
 */

/**
 * @typedef {Object} StockConfig
 * @property {number} stockTankLiters - Size of each stock tank
 * @property {number} concentrateRatio - Dilution ratio (e.g., 10 = 10:1)
 * @property {number} reservoirLiters - Target reservoir size
 */

/**
 * @typedef {Object} StockResult
 * @property {number} rawMlPerTank - ml of raw nutrient to add to stock tank
 * @property {number} waterMlPerTank - ml of water to fill stock tank
 * @property {number} stockMlPerDose - ml to pump from stock tank per dose event
 * @property {number} dosesPerTank - How many dose events one stock tank covers
 */

/**
 * Calculate stock solution mixing volumes.
 * @param {number} rawMlPerDose - ml of raw nutrient per dose (from calcDose)
 * @param {StockConfig} config
 * @returns {StockResult}
 */
export function calcStockMix(rawMlPerDose, config) {
  const { stockTankLiters, concentrateRatio, reservoirLiters } = config;
  const stockTankMl = stockTankLiters * 1000;

  const rawMlPerTank = stockTankMl / concentrateRatio;
  const waterMlPerTank = stockTankMl - rawMlPerTank;
  const stockMlPerDose = rawMlPerDose * concentrateRatio;
  const dosesPerTank = stockMlPerDose > 0 ? Math.floor(stockTankMl / stockMlPerDose) : 0;

  return { rawMlPerTank, waterMlPerTank, stockMlPerDose, dosesPerTank };
}

/**
 * Calculate how many days a stock tank will last.
 * @param {number} dosesPerTank - From calcStockMix
 * @param {number} dosingIntervalHours - Hours between doses
 * @returns {number} Days until stock tank empty
 */
export function calcStockDuration(dosesPerTank, dosingIntervalHours) {
  if (dosingIntervalHours <= 0 || dosesPerTank <= 0) return 0;
  return Math.floor(dosesPerTank * dosingIntervalHours / 24);
}

/**
 * Build a full stock solution plan for all pump channels.
 * @param {Record<string, number>} mlPerPump - From DoseResult.mlPerPump
 * @param {StockConfig} config
 * @returns {Record<string, StockResult>}
 */
export function buildStockPlan(mlPerPump, config) {
  const plan = {};
  for (const [pump, rawMl] of Object.entries(mlPerPump)) {
    if (rawMl > 0) {
      plan[pump] = calcStockMix(rawMl, config);
    }
  }
  return plan;
}

/** Common stock tank presets */
export const STOCK_PRESETS = [
  { name: 'Small (1L tank, 10:1)', stockTankLiters: 1, concentrateRatio: 10 },
  { name: 'Medium (5L tank, 10:1)', stockTankLiters: 5, concentrateRatio: 10 },
  { name: 'Large (20L tank, 20:1)', stockTankLiters: 20, concentrateRatio: 20 },
  { name: 'Commercial (50L tank, 50:1)', stockTankLiters: 50, concentrateRatio: 50 }
];

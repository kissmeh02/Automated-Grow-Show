/**
 * @module calculators/training-schedule — Pure functions for plant training schedules.
 * All calculations are deterministic and side-effect-free.
 */

const TECHNIQUES = [
  { name: 'topping',      weekMin: 3, weekMax: 4, risk: 'medium', instructions: 'Cut main stem above 4th-5th node to split growth into two tops' },
  { name: 'LST',          weekMin: 3, weekMax: 6, risk: 'low',    instructions: 'Gently bend and tie branches to expose lower bud sites to light' },
  { name: 'SCROG weave',  weekMin: 5, weekMax: 7, risk: 'low',    instructions: 'Weave branches through SCROG net to create even canopy' },
  { name: 'lollipop',     weekMin: 7, weekMax: 8, risk: 'medium', instructions: 'Remove lower growth below canopy to redirect energy to top colas' },
  { name: 'defoliation',  weekMin: 9, weekMax: 9, risk: 'high',   instructions: 'Remove large fan leaves blocking bud sites (flower week 3)' },
];

const RECOVERY_DAYS_BASE = 3;
const SCROG_FLIP_COVERAGE_MIN = 60;
const SCROG_FLIP_COVERAGE_MAX = 70;

/**
 * @typedef {Object} TrainingPlan
 * @property {string} technique    - Technique name
 * @property {string} instructions - Step-by-step guidance
 * @property {string} timing       - When to perform
 * @property {string} riskLevel    - 'low'|'medium'|'high'
 */

/**
 * Get the recommended training plan for a given week.
 * @param {'indoor'|'outdoor'} style - Growing style
 * @param {number} week              - Current grow week (1-indexed)
 * @param {number} plantCount        - Number of plants
 * @returns {TrainingPlan}
 */
export function getTrainingPlan(style, week, plantCount) {
  const match = TECHNIQUES.find(t => week >= t.weekMin && week <= t.weekMax);

  if (!match) {
    return { technique: 'none', instructions: 'No training scheduled this week — let plants recover or grow', timing: `Week ${week}`, riskLevel: 'low' };
  }

  const perPlantNote = plantCount > 1 ? ` — repeat for all ${plantCount} plants` : '';
  return {
    technique: match.name,
    instructions: match.instructions + perPlantNote,
    timing: `Week ${week} (${style})`,
    riskLevel: match.risk,
  };
}

/**
 * @typedef {Object} ToppingSitesResult
 * @property {number} colaCount     - Expected cola count
 * @property {number} yieldMultiplier - Approximate yield increase factor
 * @property {number} recoveryDays   - Days needed to recover
 */

/**
 * Calculate expected cola count and recovery time from multiple toppings.
 * Each topping doubles the number of colas.
 * @param {number} toppingCount - Number of sequential toppings (0-5)
 * @returns {ToppingSitesResult}
 */
export function calcToppingSites(toppingCount) {
  const capped = Math.max(0, Math.min(toppingCount, 5));
  const colaCount = Math.pow(2, capped);
  const yieldMultiplier = Math.round((1 + capped * 0.35) * 100) / 100;
  const recoveryDays = capped * RECOVERY_DAYS_BASE;
  return { colaCount, yieldMultiplier, recoveryDays };
}

/**
 * Calculate SCROG coverage and whether the canopy is ready to flip to flower.
 * @param {number} plantCount  - Number of plants
 * @param {number} tentSqft    - Tent footprint in square feet
 * @param {number} weeksOfVeg  - Weeks spent in vegetative stage
 * @returns {{coveragePercent: number, plantsPerSquare: number, readyToFlip: boolean}}
 */
export function calcScrogCoverage(plantCount, tentSqft, weeksOfVeg) {
  const plantsPerSquare = Math.round((plantCount / tentSqft) * 100) / 100;
  const coveragePerPlant = Math.min(25, weeksOfVeg * 3.5);
  const coveragePercent = Math.min(100, Math.round(plantCount * coveragePerPlant));
  const readyToFlip = coveragePercent >= SCROG_FLIP_COVERAGE_MIN && coveragePercent <= 100;
  return { coveragePercent, plantsPerSquare, readyToFlip };
}

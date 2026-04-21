/**
 * @module calculators/dry-cure — Pure functions for drying and curing environment control.
 * All calculations are deterministic and side-effect-free.
 */

const IDEAL_VPD_MIN = 0.8;
const IDEAL_VPD_MAX = 1.2;
const TARGET_DRY_DAYS_MIN = 7;
const TARGET_DRY_DAYS_MAX = 14;
const MOLD_RISK_DAYS = 18;
const TOO_FAST_DAYS = 5;
const CURE_TARGET_RH = 62;
const MOISTURE_TARGET_MIN = 10;
const MOISTURE_TARGET_MAX = 12;

const DENSITY_MULTIPLIER = { light: 0.75, medium: 1.0, dense: 1.35 };

/**
 * Calculate saturation vapour pressure using the Magnus formula.
 * @param {number} tempC - Temperature in Celsius
 * @returns {number} Saturation VP in kPa
 */
function calcSatVp(tempC) {
  return 0.6108 * Math.exp((17.27 * tempC) / (tempC + 237.3));
}

/**
 * Calculate vapour pressure deficit for a dry room.
 * Target range 0.8-1.2 kPa for ideal slow drying.
 * @param {number} tempC     - Room temperature in Celsius
 * @param {number} rhPercent - Relative humidity 0-100
 * @returns {{vpd: number, inRange: boolean}}
 */
export function calcDryRoomVpd(tempC, rhPercent) {
  const svp = calcSatVp(tempC);
  const vpd = Math.round((svp * (1 - rhPercent / 100)) * 1000) / 1000;
  const inRange = vpd >= IDEAL_VPD_MIN && vpd <= IDEAL_VPD_MAX;
  return { vpd, inRange };
}

/**
 * Estimate total drying time based on environment and bud density.
 * @param {number} tempC                      - Room temperature in Celsius
 * @param {number} rhPercent                   - Relative humidity 0-100
 * @param {'light'|'medium'|'dense'} budDensity - Bud density category
 * @returns {{estimatedDays: number, riskLevel: 'ok'|'too-fast'|'too-slow'|'mold-risk'}}
 */
export function estimateDryTime(tempC, rhPercent, budDensity) {
  const baseDays = 10;
  const tempFactor = 1 - (tempC - 20) * 0.05;
  const rhFactor = 1 + (rhPercent - 55) * 0.02;
  const densityFactor = DENSITY_MULTIPLIER[budDensity] ?? 1.0;
  const estimatedDays = Math.max(1, Math.round(baseDays * tempFactor * rhFactor * densityFactor));

  const riskLevel = estimatedDays < TOO_FAST_DAYS ? 'too-fast'
    : estimatedDays > MOLD_RISK_DAYS ? 'mold-risk'
    : estimatedDays > TARGET_DRY_DAYS_MAX ? 'too-slow'
    : 'ok';

  return { estimatedDays, riskLevel };
}

/**
 * Generate cure schedule parameters for a given week.
 * @param {number} weekNumber - Cure week (1-indexed)
 * @returns {{burpFrequency: string, burpDurationMinutes: number, targetRh: number, bovedaPack: boolean, notes: string}}
 */
export function calcCureSchedule(weekNumber) {
  if (weekNumber <= 1) {
    return { burpFrequency: '3x daily', burpDurationMinutes: 15, targetRh: 62, bovedaPack: false, notes: 'First week — burp frequently to release excess moisture' };
  }
  if (weekNumber <= 2) {
    return { burpFrequency: '2x daily', burpDurationMinutes: 10, targetRh: 62, bovedaPack: false, notes: 'Second week — reduce burping as RH stabilises' };
  }
  if (weekNumber <= 4) {
    return { burpFrequency: '1x daily', burpDurationMinutes: 5, targetRh: 62, bovedaPack: true, notes: 'Weeks 3-4 — add Boveda pack, brief daily burps' };
  }
  return { burpFrequency: 'every 2-3 days', burpDurationMinutes: 5, targetRh: CURE_TARGET_RH, bovedaPack: true, notes: `Week ${weekNumber}+ — long cure phase, minimal intervention` };
}

/**
 * Check current dry room conditions and recommend adjustments.
 * @param {number} tempC     - Room temperature in Celsius
 * @param {number} rhPercent - Relative humidity 0-100
 * @returns {{status: string, warnings: string[], fanSpeed: 'off'|'low'|'medium'|'high', dehumidifierNeeded: boolean}}
 */
export function checkDryConditions(tempC, rhPercent) {
  const warnings = [];
  let fanSpeed = 'low';
  let dehumidifierNeeded = false;

  if (tempC > 24) { warnings.push('Temperature too high — slows terpene preservation'); fanSpeed = 'medium'; }
  if (tempC < 15) { warnings.push('Temperature too low — drying will stall'); }
  if (rhPercent > 65) { warnings.push('Humidity too high — mold risk'); dehumidifierNeeded = true; fanSpeed = 'high'; }
  if (rhPercent < 45) { warnings.push('Humidity too low — drying too fast, hay smell risk'); fanSpeed = 'off'; }

  const status = warnings.length === 0 ? 'Conditions optimal' : `${warnings.length} issue(s) detected`;
  return { status, warnings, fanSpeed, dehumidifierNeeded };
}

/**
 * Calculate moisture content from wet and dry weights.
 * Target 10-12% for starting the cure.
 * @param {number} wetWeightG - Wet weight in grams
 * @param {number} dryWeightG - Dry weight in grams
 * @returns {{moisturePercent: number, readyToCure: boolean}}
 */
export function calcMoistureContent(wetWeightG, dryWeightG) {
  if (wetWeightG <= 0) return { moisturePercent: 0, readyToCure: false };
  const moisturePercent = Math.round(((wetWeightG - dryWeightG) / wetWeightG) * 1000) / 10;
  const readyToCure = moisturePercent >= MOISTURE_TARGET_MIN && moisturePercent <= MOISTURE_TARGET_MAX;
  return { moisturePercent, readyToCure };
}

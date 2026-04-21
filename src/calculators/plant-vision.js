/**
 * @module calculators/plant-vision — Pure functions for plant health analysis.
 * All calculations are deterministic and side-effect-free.
 */

const HEALTHY_GREEN_MIN = 80;
const YELLOW_WARNING_THRESHOLD = 15;
const BROWN_CRITICAL_THRESHOLD = 5;
const STRETCH_CM_PER_DAY = 3;
const PEAK_CLOUDY = 70;
const PEAK_AMBER = 20;
const PAST_PEAK_AMBER = 50;
const COVERAGE_MIN = 60;
const UNIFORMITY_MIN = 70;
const DECLINE_THRESHOLD = -5;
const IMPROVE_THRESHOLD = 5;

/**
 * @typedef {Object} CanopyColorResult
 * @property {number}   healthScore - 0-100
 * @property {'healthy'|'warning'|'critical'} status
 * @property {string[]} issues
 */

/**
 * Analyze canopy color distribution to assess plant health.
 * @param {number} greenPercent   - Percentage of green canopy
 * @param {number} yellowPercent  - Percentage of yellow canopy
 * @param {number} brownPercent   - Percentage of brown canopy
 * @param {number} purplePercent  - Percentage of purple canopy
 * @returns {CanopyColorResult}
 */
export function analyzeCanopyColor(greenPercent, yellowPercent, brownPercent, purplePercent) {
  const issues = [];
  let healthScore = Math.min(100, greenPercent);

  if (yellowPercent > YELLOW_WARNING_THRESHOLD) {
    issues.push('Possible nitrogen deficiency — excess yellowing');
    healthScore -= (yellowPercent - YELLOW_WARNING_THRESHOLD) * 2;
  }
  if (brownPercent > BROWN_CRITICAL_THRESHOLD) {
    issues.push('Critical tissue damage — brown spots exceed safe threshold');
    healthScore -= brownPercent * 3;
  }
  if (purplePercent > 0) {
    issues.push('Purple coloration detected — may be genetics or cold stress (info)');
  }

  healthScore = Math.max(0, Math.min(100, Math.round(healthScore)));
  const status = brownPercent > BROWN_CRITICAL_THRESHOLD ? 'critical'
    : healthScore < 60 ? 'warning'
    : 'healthy';

  return { healthScore, status, issues };
}

/**
 * @typedef {Object} GrowthRateResult
 * @property {number}  dailyGrowthCm
 * @property {boolean} isStretching
 * @property {number}  projectedHeightCm
 * @property {number}  daysToCanopyFull
 */

/**
 * Estimate growth rate from height measurements over time.
 * @param {{daySinceStart: number, heightCm: number}[]} measurements
 * @returns {GrowthRateResult}
 */
export function estimateGrowthRate(measurements) {
  if (measurements.length < 2) {
    return { dailyGrowthCm: 0, isStretching: false, projectedHeightCm: 0, daysToCanopyFull: 0 };
  }
  const sorted = [...measurements].sort((a, b) => a.daySinceStart - b.daySinceStart);
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const daySpan = last.daySinceStart - first.daySinceStart || 1;
  const dailyGrowthCm = (last.heightCm - first.heightCm) / daySpan;
  const isStretching = dailyGrowthCm > STRETCH_CM_PER_DAY;
  const TARGET_HEIGHT_CM = 120;
  const remaining = Math.max(0, TARGET_HEIGHT_CM - last.heightCm);
  const daysToCanopyFull = dailyGrowthCm > 0 ? Math.ceil(remaining / dailyGrowthCm) : Infinity;
  const projectedHeightCm = Math.round(last.heightCm + dailyGrowthCm * 14);

  return { dailyGrowthCm: Math.round(dailyGrowthCm * 100) / 100, isStretching, projectedHeightCm, daysToCanopyFull };
}

/**
 * @typedef {Object} TrichomeResult
 * @property {number} readiness - 0-100
 * @property {string} recommendation
 * @property {string} harvestWindow
 */

/**
 * Score trichome maturity to determine harvest readiness.
 * @param {number} clearPercent  - Percentage of clear trichomes
 * @param {number} cloudyPercent - Percentage of cloudy trichomes
 * @param {number} amberPercent  - Percentage of amber trichomes
 * @returns {TrichomeResult}
 */
export function scoreTrichomeReadiness(clearPercent, cloudyPercent, amberPercent) {
  if (amberPercent >= PAST_PEAK_AMBER) {
    return { readiness: Math.max(0, 100 - (amberPercent - 30)), recommendation: 'Past peak — harvest immediately to avoid degradation', harvestWindow: 'overdue' };
  }
  const cloudyWeight = (cloudyPercent / PEAK_CLOUDY) * 70;
  const amberWeight = (amberPercent / PEAK_AMBER) * 30;
  const readiness = Math.max(0, Math.min(100, Math.round(cloudyWeight + amberWeight)));

  const recommendation = readiness >= 90 ? 'Peak maturity — harvest now for maximum potency'
    : readiness >= 70 ? 'Near peak — harvest within 3-5 days'
    : readiness >= 40 ? 'Developing — check again in 5-7 days'
    : 'Too early — trichomes still maturing';

  const harvestWindow = readiness >= 90 ? '0-3 days'
    : readiness >= 70 ? '3-7 days'
    : readiness >= 40 ? '1-2 weeks'
    : '2+ weeks';

  return { readiness, recommendation, harvestWindow };
}

/**
 * Detect canopy coverage and uniformity issues.
 * @param {number} coveragePercent  - Canopy coverage 0-100
 * @param {number} uniformityScore  - Evenness 0-100
 * @param {number} hotspotCount     - Number of light hotspots
 * @returns {{issues: string[], suggestions: string[]}}
 */
export function detectCanopyIssues(coveragePercent, uniformityScore, hotspotCount) {
  const issues = [];
  const suggestions = [];

  if (coveragePercent < COVERAGE_MIN) {
    issues.push(`Low canopy coverage (${coveragePercent}%)`);
    suggestions.push('Apply more LST or SCROG training to fill empty space');
  }
  if (uniformityScore < UNIFORMITY_MIN) {
    issues.push(`Uneven canopy (uniformity ${uniformityScore}/100)`);
    suggestions.push('Adjust SCROG net or tuck taller branches to level canopy');
  }
  if (hotspotCount > 0) {
    issues.push(`${hotspotCount} light hotspot(s) detected`);
    suggestions.push('Raise light or improve diffusion to reduce hotspots');
  }
  return { issues, suggestions };
}

/**
 * Build a health timeline trend from daily scores.
 * @param {{day: number, healthScore: number, notes: string}[]} dailyScores
 * @returns {{trend: 'improving'|'stable'|'declining', avgScore: number, alerts: string[]}}
 */
export function buildHealthTimeline(dailyScores) {
  if (dailyScores.length === 0) {
    return { trend: 'stable', avgScore: 0, alerts: [] };
  }
  const avgScore = Math.round(dailyScores.reduce((s, d) => s + d.healthScore, 0) / dailyScores.length);
  const alerts = [];

  const half = Math.floor(dailyScores.length / 2) || 1;
  const firstHalf = dailyScores.slice(0, half);
  const secondHalf = dailyScores.slice(half);
  const avgFirst = firstHalf.reduce((s, d) => s + d.healthScore, 0) / firstHalf.length;
  const avgSecond = secondHalf.reduce((s, d) => s + d.healthScore, 0) / secondHalf.length;
  const delta = avgSecond - avgFirst;

  const trend = delta > IMPROVE_THRESHOLD ? 'improving'
    : delta < DECLINE_THRESHOLD ? 'declining'
    : 'stable';

  if (trend === 'declining') {
    alerts.push('Health trend is declining — investigate environment and nutrients');
  }
  dailyScores.filter(d => d.healthScore < 40).forEach(d => {
    alerts.push(`Critical health score (${d.healthScore}) on day ${d.day}`);
  });

  return { trend, avgScore, alerts };
}

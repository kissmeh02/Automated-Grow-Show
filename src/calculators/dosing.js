/**
 * @module calculators/dosing — Pure functions for automatic nutrient dosing.
 * All calculations are deterministic and side-effect-free.
 */

import {
  DOSING_PROFILES,
  PUMP_SPECS,
  MEDIUM_MODIFIERS,
  WATER_SOURCES,
  ALARM_THRESHOLDS
} from '../config/dosing.js';

/**
 * @typedef {Object} DoseResult
 * @property {string} stage - Current grow stage name
 * @property {Record<string, number>} mlPerPump - ml to dispense per pump channel
 * @property {number} totalDoseMl - Sum of all pump volumes
 * @property {number} pumpTimeSec - Total pump run time in seconds
 * @property {boolean} isFlush - Whether this stage is flush (no dosing)
 */

/**
 * Get the dosing profile for a given week number.
 * @param {number} week - Current grow week (1-indexed)
 * @returns {import('../config/dosing.js').DosingProfile|null}
 */
export function getProfileForWeek(week) {
  return DOSING_PROFILES.find(
    p => week >= p.weekRange[0] && week <= p.weekRange[1]
  ) || null;
}

/**
 * Apply temperature compensation to an EC reading.
 * EC drifts ~2% per degree C from the 25C reference.
 * @param {number} rawEc - Measured EC value
 * @param {number} tempC - Solution temperature in Celsius
 * @returns {number} Compensated EC at 25C reference
 */
export function compensateEc(rawEc, tempC) {
  const REFERENCE_TEMP_C = 25;
  const DRIFT_PER_DEGREE = 0.02;
  const correction = 1 + DRIFT_PER_DEGREE * (tempC - REFERENCE_TEMP_C);
  return rawEc / correction;
}

/**
 * Calculate the top-off volume needed before dosing.
 * Evaporation/transpiration concentrates EC — add plain water first.
 * @param {number} currentVolumeLiters - Current reservoir level
 * @param {number} targetVolumeLiters - Full reservoir volume
 * @returns {number} Liters of plain pH water to add
 */
export function calcTopOff(currentVolumeLiters, targetVolumeLiters) {
  if (currentVolumeLiters >= targetVolumeLiters) return 0;
  return Math.round((targetVolumeLiters - currentVolumeLiters) * 10) / 10;
}

/**
 * Calculate nutrient doses for a reservoir.
 * Scales the per-4L profile values to the actual reservoir volume,
 * adjusted for medium type and water source.
 *
 * @param {object} params
 * @param {number} params.week - Current grow week
 * @param {number} params.reservoirLiters - Total reservoir volume
 * @param {string} params.medium - Growing medium key (coco, soil, dwc, etc.)
 * @param {number} [params.waterSourceIndex=0] - Index into WATER_SOURCES
 * @returns {DoseResult|null} null if week has no matching profile
 */
export function calcDose({ week, reservoirLiters, medium, waterSourceIndex = 0 }) {
  const profile = getProfileForWeek(week);
  if (!profile) return null;

  const isFlush = profile.stage === 'Flush' || profile.dosingIntervalHours === 0;
  if (isFlush) {
    return {
      stage: profile.stage,
      mlPerPump: { micro: 0, gro: 0, bloom: 0, calimagic: 0, koolbloom: 0 },
      totalDoseMl: 0,
      pumpTimeSec: 0,
      isFlush: true
    };
  }

  const medMod = MEDIUM_MODIFIERS[medium] || MEDIUM_MODIFIERS.coco;
  const waterSource = WATER_SOURCES[waterSourceIndex] || WATER_SOURCES[0];

  const scaleFactor = reservoirLiters / 4;
  const ecMult = medMod.ecMultiplier;

  const calimagicMult = medMod.calimagicMultiplier
    * (waterSource.hardnessPpm > 200 ? 0 : waterSource.hardnessPpm > 100 ? 0.5 : 1.0);

  const mlPerPump = {
    micro: roundDose(profile.micro * scaleFactor * ecMult),
    gro: roundDose(profile.gro * scaleFactor * ecMult),
    bloom: roundDose(profile.bloom * scaleFactor * ecMult),
    calimagic: roundDose(profile.calimagic * scaleFactor * calimagicMult),
    koolbloom: roundDose(profile.koolbloom * scaleFactor * ecMult)
  };

  const totalDoseMl = Object.values(mlPerPump).reduce((sum, v) => sum + v, 0);
  const pumpTimeSec = Math.ceil(totalDoseMl / PUMP_SPECS.flowRateMlPerMin * 60);

  return { stage: profile.stage, mlPerPump, totalDoseMl, pumpTimeSec, isFlush: false };
}

/**
 * Validate a dose against safety limits.
 * @param {DoseResult} dose
 * @returns {{safe: boolean, warnings: string[]}}
 */
export function validateDose(dose) {
  const warnings = [];

  if (dose.isFlush) return { safe: true, warnings };

  const maxPerChannel = PUMP_SPECS.maxDoseMlPerEvent;
  for (const [pump, ml] of Object.entries(dose.mlPerPump)) {
    if (ml > maxPerChannel) {
      warnings.push(`${pump} dose ${ml}ml exceeds max ${maxPerChannel}ml per event`);
    }
  }

  if (dose.totalDoseMl > ALARM_THRESHOLDS.maxDosePerHourMl) {
    warnings.push(`Total dose ${dose.totalDoseMl}ml exceeds hourly max ${ALARM_THRESHOLDS.maxDosePerHourMl}ml`);
  }

  return { safe: warnings.length === 0, warnings };
}

/**
 * Check if current sensor readings require an alarm or lockout.
 * @param {object} readings
 * @param {number} readings.ec
 * @param {number} readings.ph
 * @param {number} readings.tempC
 * @param {number} readings.reservoirLiters
 * @returns {{lockout: boolean, alarms: string[]}}
 */
export function checkAlarms(readings) {
  const alarms = [];
  const t = ALARM_THRESHOLDS;

  if (readings.ec > t.ecMax) alarms.push(`EC ${readings.ec} exceeds max ${t.ecMax}`);
  if (readings.ph > t.phMax) alarms.push(`pH ${readings.ph} exceeds max ${t.phMax}`);
  if (readings.ph < t.phMin) alarms.push(`pH ${readings.ph} below min ${t.phMin}`);
  if (readings.tempC > t.tempMaxC) alarms.push(`Temp ${readings.tempC}°C exceeds max ${t.tempMaxC}°C`);
  if (readings.tempC < t.tempMinC) alarms.push(`Temp ${readings.tempC}°C below min ${t.tempMinC}°C`);
  if (readings.reservoirLiters < t.reservoirMinLiters) {
    alarms.push(`Reservoir ${readings.reservoirLiters}L below min ${t.reservoirMinLiters}L`);
  }

  return { lockout: alarms.length > 0, alarms };
}

/**
 * Calculate pH adjustment volume needed.
 * Rule of thumb: 1ml pH Down per 4L drops pH by ~0.3 for most solutions.
 * @param {number} currentPh
 * @param {number} targetPh - Midpoint of target range
 * @param {number} reservoirLiters
 * @returns {{adjustMl: number, direction: 'up'|'down'|'none'}}
 */
export function calcPhAdjustment(currentPh, targetPh, reservoirLiters) {
  const PH_CHANGE_PER_ML_PER_4L = 0.3;
  const diff = currentPh - targetPh;

  if (Math.abs(diff) < 0.1) return { adjustMl: 0, direction: 'none' };

  const mlPer4L = Math.abs(diff) / PH_CHANGE_PER_ML_PER_4L;
  const adjustMl = roundDose(mlPer4L * (reservoirLiters / 4));

  return {
    adjustMl,
    direction: diff > 0 ? 'down' : 'up'
  };
}

/**
 * Build the full dosing schedule for all weeks.
 * @param {number} reservoirLiters
 * @param {string} medium
 * @param {number} [waterSourceIndex=0]
 * @returns {DoseResult[]}
 */
export function buildFullSchedule(reservoirLiters, medium, waterSourceIndex = 0) {
  const schedule = [];
  for (const profile of DOSING_PROFILES) {
    const week = profile.weekRange[0];
    const dose = calcDose({ week, reservoirLiters, medium, waterSourceIndex });
    if (dose) schedule.push(dose);
  }
  return schedule;
}

/**
 * Round a dose to nearest 0.5ml (pump precision).
 * @param {number} ml
 * @returns {number}
 */
function roundDose(ml) {
  return Math.round(ml * 2) / 2;
}

/**
 * @module calculators/calibration — Sensor calibration math and drift estimation.
 * Pure functions for pH/EC probe calibration and pump flow verification.
 */

/**
 * @typedef {Object} CalibrationPoint
 * @property {number} reference - Known standard value
 * @property {number} measured - Sensor reading at that standard
 * @property {number} timestamp - Unix ms when calibrated
 */

/**
 * @typedef {Object} CalibrationResult
 * @property {number} slope - Correction slope (ideal = 1.0)
 * @property {number} offset - Correction offset (ideal = 0.0)
 * @property {boolean} isValid - Whether calibration is within acceptable range
 * @property {string} [warning] - Warning message if marginal
 */

/** Acceptable pH probe slope range (Nernst equation ideal = 1.0) */
const PH_SLOPE_MIN = 0.85;
const PH_SLOPE_MAX = 1.15;

/** Acceptable EC probe cell constant drift */
const EC_SLOPE_MIN = 0.90;
const EC_SLOPE_MAX = 1.10;

/**
 * Calculate 2-point linear calibration from buffer solutions.
 * Used for pH probes (e.g., buffer 4.0 and 7.0).
 * @param {CalibrationPoint} low - Low buffer reading
 * @param {CalibrationPoint} high - High buffer reading
 * @returns {CalibrationResult}
 */
export function calcTwoPointCal(low, high) {
  if (high.reference === low.reference) {
    return { slope: 1, offset: 0, isValid: false, warning: 'Identical reference values' };
  }

  const slope = (high.reference - low.reference) / (high.measured - low.measured);
  const offset = low.reference - slope * low.measured;

  const isValid = slope >= PH_SLOPE_MIN && slope <= PH_SLOPE_MAX;
  const warning = !isValid
    ? `Slope ${slope.toFixed(3)} outside range [${PH_SLOPE_MIN}–${PH_SLOPE_MAX}] — replace probe`
    : undefined;

  return { slope, offset, isValid, warning };
}

/**
 * Apply a calibration correction to a raw sensor reading.
 * @param {number} rawValue - Raw sensor reading
 * @param {CalibrationResult} cal - Calibration result
 * @returns {number} Corrected value
 */
export function applyCalibration(rawValue, cal) {
  return cal.slope * rawValue + cal.offset;
}

/**
 * Calculate single-point EC calibration.
 * Uses a known standard solution (e.g., 1.413 mS/cm).
 * @param {CalibrationPoint} point - Standard solution reading
 * @returns {CalibrationResult}
 */
export function calcEcCal(point) {
  if (point.measured === 0) {
    return { slope: 1, offset: 0, isValid: false, warning: 'Zero reading — check probe connection' };
  }

  const slope = point.reference / point.measured;
  const offset = 0;

  const isValid = slope >= EC_SLOPE_MIN && slope <= EC_SLOPE_MAX;
  const warning = !isValid
    ? `EC slope ${slope.toFixed(3)} outside range [${EC_SLOPE_MIN}–${EC_SLOPE_MAX}] — clean or replace probe`
    : undefined;

  return { slope, offset, isValid, warning };
}

/**
 * Estimate days until calibration drift exceeds threshold.
 * Based on linear drift rate from last two calibrations.
 * @param {CalibrationResult} previous - Previous calibration
 * @param {CalibrationResult} current - Current calibration
 * @param {number} daysBetween - Days between calibrations
 * @param {number} [maxDrift=0.1] - Max acceptable slope drift from 1.0
 * @returns {number} Estimated days until recalibration needed (-1 if stable)
 */
export function estimateDriftDays(previous, current, daysBetween, maxDrift = 0.1) {
  const driftRate = Math.abs(current.slope - previous.slope) / daysBetween;

  if (driftRate === 0) return -1;

  const currentDrift = Math.abs(current.slope - 1.0);
  const remainingDrift = maxDrift - currentDrift;

  if (remainingDrift <= 0) return 0;

  return Math.floor(remainingDrift / driftRate);
}

/**
 * Verify pump flow rate accuracy.
 * Pump dispenses a known target, user measures actual output.
 * @param {number} targetMl - Requested dispense volume
 * @param {number} actualMl - Measured actual output
 * @returns {{accuracy: number, correctionFactor: number, isAccurate: boolean}}
 */
export function verifyPumpFlow(targetMl, actualMl) {
  if (actualMl === 0) {
    return { accuracy: 0, correctionFactor: 1, isAccurate: false };
  }

  const accuracy = actualMl / targetMl;
  const correctionFactor = targetMl / actualMl;
  const isAccurate = accuracy >= 0.95 && accuracy <= 1.05;

  return { accuracy, correctionFactor, isAccurate };
}

/**
 * @module tests/calculators/calibration — Unit tests for calibration calculator.
 * Run: node --experimental-vm-modules tests/calculators/calibration.test.js
 */

import assert from 'node:assert/strict';
import {
  calcTwoPointCal,
  applyCalibration,
  calcEcCal,
  estimateDriftDays,
  verifyPumpFlow
} from '../../src/calculators/calibration.js';

// ── calcTwoPointCal ──

console.log('calcTwoPointCal: it should return slope ~1.0 for a perfect probe');
const perfectCal = calcTwoPointCal(
  { reference: 4.0, measured: 4.0, timestamp: Date.now() },
  { reference: 7.0, measured: 7.0, timestamp: Date.now() }
);
assert.equal(perfectCal.slope, 1.0);
assert.equal(perfectCal.offset, 0.0);
assert.equal(perfectCal.isValid, true);

console.log('calcTwoPointCal: it should detect a drifted probe with non-uniform offset');
const driftedCal = calcTwoPointCal(
  { reference: 4.0, measured: 3.8, timestamp: Date.now() },
  { reference: 7.0, measured: 7.2, timestamp: Date.now() }
);
assert.equal(driftedCal.isValid, true);
assert(Math.abs(driftedCal.slope - 1.0) > 0.01);

console.log('calcTwoPointCal: it should flag a bad probe');
const badCal = calcTwoPointCal(
  { reference: 4.0, measured: 2.0, timestamp: Date.now() },
  { reference: 7.0, measured: 9.0, timestamp: Date.now() }
);
assert.equal(badCal.isValid, false);
assert(badCal.warning);

console.log('calcTwoPointCal: it should handle identical reference values');
const identicalCal = calcTwoPointCal(
  { reference: 7.0, measured: 6.0, timestamp: Date.now() },
  { reference: 7.0, measured: 7.0, timestamp: Date.now() }
);
assert.equal(identicalCal.isValid, false);

// ── applyCalibration ──

console.log('applyCalibration: it should return raw value for perfect calibration');
const corrected = applyCalibration(6.5, perfectCal);
assert.equal(corrected, 6.5);

console.log('applyCalibration: it should correct a drifted reading');
const correctedDrift = applyCalibration(5.0, driftedCal);
assert(correctedDrift !== 5.0);

// ── calcEcCal ──

console.log('calcEcCal: it should return slope 1.0 for accurate probe');
const ecPerfect = calcEcCal({ reference: 1.413, measured: 1.413, timestamp: Date.now() });
assert.equal(ecPerfect.slope, 1.0);
assert.equal(ecPerfect.isValid, true);

console.log('calcEcCal: it should handle zero reading');
const ecZero = calcEcCal({ reference: 1.413, measured: 0, timestamp: Date.now() });
assert.equal(ecZero.isValid, false);

console.log('calcEcCal: it should detect drift');
const ecDrifted = calcEcCal({ reference: 1.413, measured: 1.5, timestamp: Date.now() });
assert(ecDrifted.slope < 1.0);
assert.equal(ecDrifted.isValid, true);

// ── estimateDriftDays ──

console.log('estimateDriftDays: it should return -1 for stable probes');
const stable = estimateDriftDays(
  { slope: 1.0, offset: 0, isValid: true },
  { slope: 1.0, offset: 0, isValid: true },
  14
);
assert.equal(stable, -1);

console.log('estimateDriftDays: it should return 0 when already drifted past threshold');
const drifted = estimateDriftDays(
  { slope: 1.0, offset: 0, isValid: true },
  { slope: 1.12, offset: 0, isValid: true },
  14,
  0.1
);
assert.equal(drifted, 0);

console.log('estimateDriftDays: it should estimate future drift');
const drifting = estimateDriftDays(
  { slope: 1.0, offset: 0, isValid: true },
  { slope: 1.02, offset: 0, isValid: true },
  14,
  0.1
);
assert(drifting > 0);

// ── verifyPumpFlow ──

console.log('verifyPumpFlow: it should confirm accurate pump');
const accuratePump = verifyPumpFlow(10, 10);
assert.equal(accuratePump.isAccurate, true);
assert.equal(accuratePump.accuracy, 1.0);

console.log('verifyPumpFlow: it should detect under-dispensing');
const underPump = verifyPumpFlow(10, 8);
assert.equal(underPump.isAccurate, false);
assert(underPump.correctionFactor > 1.0);

console.log('verifyPumpFlow: it should detect over-dispensing');
const overPump = verifyPumpFlow(10, 12);
assert.equal(overPump.isAccurate, false);
assert(overPump.correctionFactor < 1.0);

console.log('verifyPumpFlow: it should handle zero output');
const zeroPump = verifyPumpFlow(10, 0);
assert.equal(zeroPump.isAccurate, false);

console.log('\n✓ All calibration tests passed');

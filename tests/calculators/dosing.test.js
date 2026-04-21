/**
 * @module tests/calculators/dosing — Unit tests for dosing calculator.
 * Run: node --experimental-vm-modules tests/calculators/dosing.test.js
 */

import assert from 'node:assert/strict';
import {
  getProfileForWeek,
  compensateEc,
  calcTopOff,
  calcDose,
  validateDose,
  checkAlarms,
  calcPhAdjustment,
  buildFullSchedule
} from '../../src/calculators/dosing.js';

// ── getProfileForWeek ──

console.log('getProfileForWeek: it should return Seedling for week 1');
assert.equal(getProfileForWeek(1).stage, 'Seedling');

console.log('getProfileForWeek: it should return Early Veg for week 3');
assert.equal(getProfileForWeek(3).stage, 'Early Veg');

console.log('getProfileForWeek: it should return Mid Flower for week 12');
assert.equal(getProfileForWeek(12).stage, 'Mid Flower');

console.log('getProfileForWeek: it should return Flush for week 15');
assert.equal(getProfileForWeek(15).stage, 'Flush');

console.log('getProfileForWeek: it should return null for week 20');
assert.equal(getProfileForWeek(20), null);

// ── compensateEc ──

console.log('compensateEc: it should return raw EC when temp is 25C');
assert.equal(compensateEc(1.5, 25), 1.5);

console.log('compensateEc: it should compensate downward when temp is above 25C');
assert(compensateEc(1.5, 30) < 1.5);

console.log('compensateEc: it should compensate upward when temp is below 25C');
assert(compensateEc(1.5, 20) > 1.5);

// ── calcTopOff ──

console.log('calcTopOff: it should return 0 when reservoir is full');
assert.equal(calcTopOff(200, 200), 0);

console.log('calcTopOff: it should return 0 when reservoir is over full');
assert.equal(calcTopOff(210, 200), 0);

console.log('calcTopOff: it should return deficit when reservoir is low');
assert.equal(calcTopOff(150, 200), 50);

// ── calcDose ──

console.log('calcDose: it should return null for invalid week');
assert.equal(calcDose({ week: 99, reservoirLiters: 200, medium: 'coco' }), null);

console.log('calcDose: it should return flush with zero doses for week 15');
const flushDose = calcDose({ week: 15, reservoirLiters: 200, medium: 'coco' });
assert.equal(flushDose.isFlush, true);
assert.equal(flushDose.totalDoseMl, 0);

console.log('calcDose: it should calculate non-zero doses for week 5 (Late Veg)');
const vegDose = calcDose({ week: 5, reservoirLiters: 200, medium: 'coco' });
assert.equal(vegDose.stage, 'Late Veg');
assert(vegDose.totalDoseMl > 0);
assert(vegDose.mlPerPump.micro > 0);
assert(vegDose.mlPerPump.gro > 0);
assert(vegDose.mlPerPump.bloom > 0);

console.log('calcDose: it should scale doses with reservoir size');
const smallDose = calcDose({ week: 5, reservoirLiters: 50, medium: 'coco' });
const largeDose = calcDose({ week: 5, reservoirLiters: 200, medium: 'coco' });
assert(largeDose.totalDoseMl > smallDose.totalDoseMl);

console.log('calcDose: it should apply soil modifier (lower EC)');
const cocoDose = calcDose({ week: 5, reservoirLiters: 200, medium: 'coco' });
const soilDose = calcDose({ week: 5, reservoirLiters: 200, medium: 'soil' });
assert(soilDose.mlPerPump.micro < cocoDose.mlPerPump.micro);

console.log('calcDose: it should boost CaliMagic for coco');
const cocoCalMag = calcDose({ week: 5, reservoirLiters: 200, medium: 'coco' });
const dwcCalMag = calcDose({ week: 5, reservoirLiters: 200, medium: 'dwc' });
assert(cocoCalMag.mlPerPump.calimagic > dwcCalMag.mlPerPump.calimagic);

console.log('calcDose: it should reduce CaliMagic for hard water source');
const roDose = calcDose({ week: 5, reservoirLiters: 200, medium: 'coco', waterSourceIndex: 0 });
const hardDose = calcDose({ week: 5, reservoirLiters: 200, medium: 'coco', waterSourceIndex: 3 });
assert(hardDose.mlPerPump.calimagic < roDose.mlPerPump.calimagic);

// ── validateDose ──

console.log('validateDose: it should pass for small reservoir dose');
const normalDose = calcDose({ week: 3, reservoirLiters: 8, medium: 'coco' });
const normalValidation = validateDose(normalDose);
assert.equal(normalValidation.safe, true);

console.log('validateDose: it should always pass for flush');
const flushValidation = validateDose(flushDose);
assert.equal(flushValidation.safe, true);

// ── checkAlarms ──

console.log('checkAlarms: it should return no alarms for normal readings');
const normalAlarms = checkAlarms({ ec: 1.5, ph: 6.0, tempC: 24, reservoirLiters: 150 });
assert.equal(normalAlarms.lockout, false);
assert.equal(normalAlarms.alarms.length, 0);

console.log('checkAlarms: it should trigger lockout on high EC');
const highEcAlarms = checkAlarms({ ec: 3.5, ph: 6.0, tempC: 24, reservoirLiters: 150 });
assert.equal(highEcAlarms.lockout, true);

console.log('checkAlarms: it should trigger lockout on low pH');
const lowPhAlarms = checkAlarms({ ec: 1.5, ph: 4.0, tempC: 24, reservoirLiters: 150 });
assert.equal(lowPhAlarms.lockout, true);

console.log('checkAlarms: it should trigger lockout on low reservoir');
const lowResAlarms = checkAlarms({ ec: 1.5, ph: 6.0, tempC: 24, reservoirLiters: 5 });
assert.equal(lowResAlarms.lockout, true);

// ── calcPhAdjustment ──

console.log('calcPhAdjustment: it should return none when pH is on target');
const noAdj = calcPhAdjustment(6.2, 6.2, 200);
assert.equal(noAdj.direction, 'none');

console.log('calcPhAdjustment: it should return down when pH is too high');
const downAdj = calcPhAdjustment(7.0, 6.2, 200);
assert.equal(downAdj.direction, 'down');
assert(downAdj.adjustMl > 0);

console.log('calcPhAdjustment: it should return up when pH is too low');
const upAdj = calcPhAdjustment(5.5, 6.2, 200);
assert.equal(upAdj.direction, 'up');
assert(upAdj.adjustMl > 0);

// ── buildFullSchedule ──

console.log('buildFullSchedule: it should return 7 stages');
const schedule = buildFullSchedule(200, 'coco');
assert.equal(schedule.length, 7);

console.log('buildFullSchedule: it should start with Seedling and end with Flush');
assert.equal(schedule[0].stage, 'Seedling');
assert.equal(schedule[6].stage, 'Flush');

console.log('\n✓ All dosing calculator tests passed');

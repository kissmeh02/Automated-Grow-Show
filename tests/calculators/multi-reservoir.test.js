/**
 * @module tests/calculators/multi-reservoir — Unit tests for multi-reservoir calculator.
 * Run: node --experimental-vm-modules tests/calculators/multi-reservoir.test.js
 */

import assert from 'node:assert/strict';
import { calcMultiReservoir, calcDailyConsumption } from '../../src/calculators/multi-reservoir.js';

// ── calcMultiReservoir ──

console.log('calcMultiReservoir: it should return dual reservoirs for perpetual style');
const perpetual = calcMultiReservoir('perpetual', 200, 'coco');
assert.equal(perpetual.reservoirs.length, 2);
assert.equal(perpetual.reservoirs[0].id, 'veg');
assert.equal(perpetual.reservoirs[1].id, 'flower');
assert.equal(perpetual.totalVolumeLiters, 200);

console.log('calcMultiReservoir: it should split 40/60 for perpetual');
assert.equal(perpetual.reservoirs[0].liters, 80);
assert.equal(perpetual.reservoirs[1].liters, 120);

console.log('calcMultiReservoir: it should return single reservoir for batch style');
const batch = calcMultiReservoir('batch', 200, 'coco');
assert.equal(batch.reservoirs.length, 1);
assert.equal(batch.reservoirs[0].id, 'main');
assert.equal(batch.reservoirs[0].liters, 200);

console.log('calcMultiReservoir: it should return single reservoir for auto style');
const auto = calcMultiReservoir('auto', 100, 'dwc');
assert.equal(auto.reservoirs.length, 1);

console.log('calcMultiReservoir: it should produce doses for each reservoir');
assert.equal(perpetual.doses.length, 2);
assert(perpetual.doses[0] !== null);
assert(perpetual.doses[1] !== null);

console.log('calcMultiReservoir: it should give different stages for veg vs flower');
assert.equal(perpetual.doses[0].stage, 'Late Veg');
assert.equal(perpetual.doses[1].stage, 'Early Flower');

// ── calcDailyConsumption ──

console.log('calcDailyConsumption: it should return positive total for active profiles');
const dailyMl = calcDailyConsumption(perpetual);
assert(dailyMl > 0);

console.log('calcDailyConsumption: it should return 0 for flush-only reservoir');
const flushRes = calcMultiReservoir('batch', 200, 'coco');
flushRes.doses = [{ isFlush: true, totalDoseMl: 0, mlPerPump: {} }];
assert.equal(calcDailyConsumption(flushRes), 0);

console.log('\n✓ All multi-reservoir tests passed');

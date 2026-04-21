/**
 * @module tests/calculators/stock-solution — Unit tests for stock solution calculator.
 * Run: node --experimental-vm-modules tests/calculators/stock-solution.test.js
 */

import assert from 'node:assert/strict';
import { calcStockMix, calcStockDuration, buildStockPlan } from '../../src/calculators/stock-solution.js';

// ── calcStockMix ──

console.log('calcStockMix: it should calculate correct raw ml for 10:1 ratio');
const mix = calcStockMix(100, { stockTankLiters: 1, concentrateRatio: 10, reservoirLiters: 200 });
assert.equal(mix.rawMlPerTank, 100);
assert.equal(mix.waterMlPerTank, 900);
assert.equal(mix.stockMlPerDose, 1000);

console.log('calcStockMix: it should calculate doses per tank');
const bigMix = calcStockMix(10, { stockTankLiters: 5, concentrateRatio: 10, reservoirLiters: 200 });
assert.equal(bigMix.rawMlPerTank, 500);
assert(bigMix.dosesPerTank > 0);

console.log('calcStockMix: it should handle zero raw dose');
const zeroMix = calcStockMix(0, { stockTankLiters: 1, concentrateRatio: 10, reservoirLiters: 200 });
assert.equal(zeroMix.dosesPerTank, 0);

// ── calcStockDuration ──

console.log('calcStockDuration: it should return days for valid inputs');
const days = calcStockDuration(12, 4);
assert.equal(days, 2);

console.log('calcStockDuration: it should return 0 for zero interval');
assert.equal(calcStockDuration(10, 0), 0);

console.log('calcStockDuration: it should return 0 for zero doses');
assert.equal(calcStockDuration(0, 4), 0);

// ── buildStockPlan ──

console.log('buildStockPlan: it should create plan for active pumps only');
const mlPerPump = { micro: 100, gro: 100, bloom: 50, calimagic: 75, koolbloom: 0 };
const plan = buildStockPlan(mlPerPump, { stockTankLiters: 5, concentrateRatio: 10, reservoirLiters: 200 });
assert(plan.micro);
assert(plan.gro);
assert(plan.bloom);
assert(plan.calimagic);
assert(!plan.koolbloom);

console.log('\n✓ All stock solution tests passed');

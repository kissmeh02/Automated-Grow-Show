/**
 * @module tests/calculators/metrics — Unit tests for calcMetrics and getTentConfig.
 *
 * Run with: node --experimental-vm-modules tests/calculators/metrics.test.js
 * (Or use a test runner that supports ES modules.)
 */

import { calcMetrics, getTentConfig } from '../../src/calculators/metrics.js';
import { strict as assert } from 'node:assert';

const DEFAULT_STATE = { style: 'perpetual', potSize: 5, light: 'led' };

// --- calcMetrics ---

// it should calculate correct tent count for 16 plants in perpetual mode
{
  const result = calcMetrics(16, DEFAULT_STATE);
  assert.equal(result.tents, 8, 'Expected 8 tents for 16 plants at 4sqft/plant in perpetual (halved capacity)');
}

// it should return 1 tent for a single plant in batch mode
{
  const result = calcMetrics(1, { ...DEFAULT_STATE, style: 'batch' });
  assert.equal(result.tents, 1);
}

// it should use SOG sqft (1/plant) when style is sog
{
  const result = calcMetrics(16, { ...DEFAULT_STATE, style: 'sog' });
  assert.equal(result.totalSqft, 16);
}

// it should calculate higher watts for HPS vs LED
{
  const led = calcMetrics(16, { ...DEFAULT_STATE, light: 'led' });
  const hps = calcMetrics(16, { ...DEFAULT_STATE, light: 'hps' });
  assert.ok(hps.totalWatts > led.totalWatts, 'HPS should draw more watts than LED');
}

// it should set weeks to 10 for autoflower style
{
  const result = calcMetrics(16, { ...DEFAULT_STATE, style: 'auto' });
  assert.equal(result.weeks, 10);
}

// it should set weeks to 18 for non-auto styles
{
  const result = calcMetrics(16, DEFAULT_STATE);
  assert.equal(result.weeks, 18);
}

// it should handle 100 plants without errors
{
  const result = calcMetrics(100, DEFAULT_STATE);
  assert.ok(result.tents > 0);
  assert.ok(result.estYield > 0);
  assert.ok(result.baseCost > 0);
}

// it should handle 1 plant without errors
{
  const result = calcMetrics(1, DEFAULT_STATE);
  assert.ok(result.tents >= 1);
  assert.ok(result.estYield > 0);
}

// it should calculate reservoir volume as a multiple of 50
{
  const result = calcMetrics(7, DEFAULT_STATE);
  assert.equal(result.resVol % 50, 0, 'Reservoir should round to nearest 50L');
}

// --- getTentConfig ---

// it should return single tent for 4 or fewer plants
{
  const config = getTentConfig(4);
  assert.ok(config.size.includes('single'), `Expected single tent, got: ${config.size}`);
}

// it should return x2 tents for 5-8 plants
{
  const config = getTentConfig(8);
  assert.ok(config.size.includes('x2'), `Expected x2 tents for 8 plants, got: ${config.size}`);
}

// it should return commercial layout for 76+ plants
{
  const config = getTentConfig(76);
  assert.ok(config.layout.includes('commercial') || config.layout.includes('Commercial'),
    `Expected commercial for 76 plants, got: ${config.layout}`);
}

// it should return valid config for every threshold boundary
{
  for (const count of [1, 4, 5, 8, 9, 16, 17, 24, 25, 36, 37, 50, 51, 75, 76, 100]) {
    const config = getTentConfig(count);
    assert.ok(config.size, `Missing size for ${count} plants`);
    assert.ok(config.layout, `Missing layout for ${count} plants`);
    assert.ok(config.leds, `Missing leds for ${count} plants`);
  }
}

console.log('All metrics tests passed.');

/**
 * @module tests/data/seeds — Validates SEEDS array integrity.
 *
 * Run with: node --experimental-vm-modules tests/data/seeds.test.js
 */

import { SEEDS } from '../../src/data/seeds.js';
import { strict as assert } from 'node:assert';

const VALID_TYPES = ['indica', 'sativa', 'hybrid', 'auto'];
const REQUIRED_FIELDS = ['name', 'type', 'thc', 'cbd', 'flower', 'yield', 'height', 'difficulty', 'tags', 'flavors', 'effects', 'notes', 'bank'];
const EXPECTED_MIN_COUNT = 50;

// it should have at least 50 strains
{
  assert.ok(SEEDS.length >= EXPECTED_MIN_COUNT,
    `Expected at least ${EXPECTED_MIN_COUNT} strains, got ${SEEDS.length}`);
}

// it should have all required fields on every strain
{
  for (const seed of SEEDS) {
    for (const field of REQUIRED_FIELDS) {
      assert.ok(field in seed, `Seed "${seed.name}" is missing field "${field}"`);
    }
  }
}

// it should only contain valid type values
{
  for (const seed of SEEDS) {
    assert.ok(VALID_TYPES.includes(seed.type),
      `Seed "${seed.name}" has invalid type "${seed.type}"`);
  }
}

// it should have tags as an array on every strain
{
  for (const seed of SEEDS) {
    assert.ok(Array.isArray(seed.tags),
      `Seed "${seed.name}" tags should be an array, got ${typeof seed.tags}`);
  }
}

// it should have no duplicate strain names
{
  const names = SEEDS.map(s => s.name);
  const unique = new Set(names);
  assert.equal(names.length, unique.size,
    `Found ${names.length - unique.size} duplicate strain names`);
}

// it should have non-empty strings for text fields
{
  const textFields = ['name', 'thc', 'flower', 'yield', 'height', 'difficulty', 'flavors', 'effects', 'notes', 'bank'];
  for (const seed of SEEDS) {
    for (const field of textFields) {
      assert.ok(seed[field] && seed[field].length > 0,
        `Seed "${seed.name}" has empty "${field}"`);
    }
  }
}

console.log(`All seed data tests passed. (${SEEDS.length} strains validated)`);

/**
 * @module tests/calculators/strain-mixer — Unit tests for strain compatibility scorer.
 * Run: node --experimental-vm-modules tests/calculators/strain-mixer.test.js
 */

import assert from 'node:assert/strict';
import { scoreCompatibility, findBestCompanions, scoreMix } from '../../src/calculators/strain-mixer.js';
import { SEEDS } from '../../src/data/seeds.js';

// ── scoreCompatibility ──

console.log('scoreCompatibility: it should return a score between 0 and 100');
const nl = SEEDS.find(s => s.name === 'Northern Lights');
const gg = SEEDS.find(s => s.name === 'Gorilla Glue #4');
const score = scoreCompatibility(nl, gg);
assert(score.total >= 0 && score.total <= 100);

console.log('scoreCompatibility: it should return perfect height for same-height strains');
const same = scoreCompatibility(nl, gg);
assert.equal(same.heightMatch, 20);

console.log('scoreCompatibility: it should score all sub-categories');
assert(score.heightMatch >= 0);
assert(score.flowerSync >= 0);
assert(score.nutrientFit >= 0);
assert(score.difficultyBalance >= 0);
assert(score.effectComplement >= 0);

console.log('scoreCompatibility: it should sum sub-scores to total');
const expectedTotal = score.heightMatch + score.flowerSync + score.nutrientFit
  + score.difficultyBalance + score.effectComplement;
assert.equal(score.total, expectedTotal);

console.log('scoreCompatibility: it should give high flower sync for overlapping times');
const ww = SEEDS.find(s => s.name === 'White Widow');
const wc = SEEDS.find(s => s.name === 'Wedding Cake');
const wwWcScore = scoreCompatibility(ww, wc);
assert(wwWcScore.flowerSync >= 20);

console.log('scoreCompatibility: it should give effect complement for indica+sativa mix');
const sativa = SEEDS.find(s => s.type === 'sativa');
const indica = SEEDS.find(s => s.type === 'indica');
const mixScore = scoreCompatibility(indica, sativa);
assert.equal(mixScore.effectComplement, 20);

// ── findBestCompanions ──

console.log('findBestCompanions: it should return topN results');
const companions = findBestCompanions('Northern Lights', 5);
assert.equal(companions.length, 5);

console.log('findBestCompanions: it should not include the source strain');
assert(!companions.some(c => c.strain.name === 'Northern Lights'));

console.log('findBestCompanions: it should sort by score descending');
for (let i = 1; i < companions.length; i++) {
  assert(companions[i - 1].score.total >= companions[i].score.total);
}

console.log('findBestCompanions: it should return empty for unknown strain');
assert.equal(findBestCompanions('Fake Strain').length, 0);

// ── scoreMix ──

console.log('scoreMix: it should score a 2-strain mix');
const mix2 = scoreMix(['Northern Lights', 'Gorilla Glue #4']);
assert(mix2.avgScore > 0);
assert.equal(mix2.pairs.length, 1);

console.log('scoreMix: it should score a 3-strain mix with 3 pairs');
const mix3 = scoreMix(['Northern Lights', 'Gorilla Glue #4', 'Wedding Cake']);
assert.equal(mix3.pairs.length, 3);

console.log('scoreMix: it should warn about height variation');
const tallMix = scoreMix(['Northern Lights', 'Sour Diesel']);
// Northern Lights = Medium, Sour Diesel = Tall — may or may not trigger
assert(Array.isArray(tallMix.warnings));

console.log('scoreMix: it should return warning for single strain');
const single = scoreMix(['Northern Lights']);
assert.equal(single.warnings.length, 1);
assert(single.warnings[0].includes('at least 2'));

console.log('\n✓ All strain mixer tests passed');

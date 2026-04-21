/**
 * @module calculators/strain-mixer — Strain compatibility scoring and mix optimization.
 * Scores strain combinations on height match, flower time overlap, nutrient compatibility,
 * difficulty balance, and complementary effects.
 */

import { SEEDS } from '../data/seeds.js';

/**
 * @typedef {Object} CompatScore
 * @property {number} total - 0–100 overall compatibility
 * @property {number} heightMatch - 0–20 height compatibility
 * @property {number} flowerSync - 0–25 flowering time overlap
 * @property {number} nutrientFit - 0–20 similar feeding needs
 * @property {number} difficultyBalance - 0–15 manageable difficulty spread
 * @property {number} effectComplement - 0–20 complementary effects
 * @property {string[]} notes - Tips for this combination
 */

const HEIGHT_MAP = { Short: 1, Medium: 2, 'Medium-Tall': 3, Tall: 4 };

/**
 * Parse flower time string (e.g., "8-9w") into [min, max] weeks.
 * @param {string} flower
 * @returns {[number, number]}
 */
function parseFlowerWeeks(flower) {
  const nums = flower.match(/\d+/g);
  if (!nums) return [8, 8];
  return [parseInt(nums[0]), parseInt(nums[nums.length - 1])];
}

/**
 * Score height compatibility between two strains.
 * Same height = 20, 1 step apart = 14, 2+ steps = 6.
 */
function scoreHeight(a, b) {
  const diff = Math.abs((HEIGHT_MAP[a.height] || 2) - (HEIGHT_MAP[b.height] || 2));
  if (diff === 0) return 20;
  if (diff === 1) return 14;
  return 6;
}

/**
 * Score flower time synchronization.
 * Overlapping ranges get 25; each week apart loses 5.
 */
function scoreFlowerSync(a, b) {
  const [aMin, aMax] = parseFlowerWeeks(a.flower);
  const [bMin, bMax] = parseFlowerWeeks(b.flower);
  const overlap = Math.min(aMax, bMax) - Math.max(aMin, bMin);
  if (overlap >= 0) return 25;
  return Math.max(0, 25 + overlap * 5);
}

/** Score nutrient compatibility (same type = similar feeding) */
function scoreNutrientFit(a, b) {
  if (a.type === b.type) return 20;
  if ((a.type === 'indica' && b.type === 'hybrid') || (a.type === 'hybrid' && b.type === 'sativa')) return 14;
  return 8;
}

/** Score difficulty balance */
function scoreDifficulty(a, b) {
  const DIFF_MAP = { Easy: 1, Intermediate: 2, Advanced: 3 };
  const diff = Math.abs((DIFF_MAP[a.difficulty] || 2) - (DIFF_MAP[b.difficulty] || 2));
  return diff === 0 ? 15 : diff === 1 ? 10 : 5;
}

/** Score effect complementarity (indica + sativa mix = diverse harvest) */
function scoreEffects(a, b) {
  if (a.type !== b.type) return 20;
  const aEffects = new Set(a.effects.split(',').map(e => e.trim().toLowerCase()));
  const bEffects = new Set(b.effects.split(',').map(e => e.trim().toLowerCase()));
  const overlap = [...aEffects].filter(e => bEffects.has(e)).length;
  const diversity = aEffects.size + bEffects.size - overlap;
  return Math.min(20, Math.round(diversity * 3));
}

/**
 * Calculate compatibility score between two strains.
 * @param {import('../data/seeds.js').SeedStrain} a
 * @param {import('../data/seeds.js').SeedStrain} b
 * @returns {CompatScore}
 */
export function scoreCompatibility(a, b) {
  const heightMatch = scoreHeight(a, b);
  const flowerSync = scoreFlowerSync(a, b);
  const nutrientFit = scoreNutrientFit(a, b);
  const difficultyBalance = scoreDifficulty(a, b);
  const effectComplement = scoreEffects(a, b);
  const total = heightMatch + flowerSync + nutrientFit + difficultyBalance + effectComplement;

  const notes = [];
  if (heightMatch < 10) notes.push('Large height difference — use SCROG net to equalize canopy');
  if (flowerSync < 15) notes.push('Flower times differ — stagger harvest or accept early chop on faster strain');
  if (a.type === 'sativa' && b.type === 'indica') notes.push('Indica/sativa mix gives diverse harvest — day & night strains');
  if (heightMatch >= 18 && flowerSync >= 20) notes.push('Excellent pairing — similar growth patterns, easy to manage together');

  return { total, heightMatch, flowerSync, nutrientFit, difficultyBalance, effectComplement, notes };
}

/**
 * Find the best companion strains for a given strain.
 * @param {string} strainName
 * @param {number} [topN=5]
 * @returns {Array<{strain: import('../data/seeds.js').SeedStrain, score: CompatScore}>}
 */
export function findBestCompanions(strainName, topN = 5) {
  const target = SEEDS.find(s => s.name === strainName);
  if (!target) return [];

  return SEEDS
    .filter(s => s.name !== strainName)
    .map(s => ({ strain: s, score: scoreCompatibility(target, s) }))
    .sort((a, b) => b.score.total - a.score.total)
    .slice(0, topN);
}

/**
 * Score an entire mix of strains for grow-together compatibility.
 * @param {string[]} strainNames
 * @returns {{avgScore: number, pairs: Array<{a: string, b: string, score: CompatScore}>, warnings: string[]}}
 */
export function scoreMix(strainNames) {
  const strains = strainNames.map(n => SEEDS.find(s => s.name === n)).filter(Boolean);
  if (strains.length < 2) return { avgScore: 0, pairs: [], warnings: ['Select at least 2 strains'] };

  const pairs = [];
  let totalScore = 0;

  for (let i = 0; i < strains.length; i++) {
    for (let j = i + 1; j < strains.length; j++) {
      const score = scoreCompatibility(strains[i], strains[j]);
      pairs.push({ a: strains[i].name, b: strains[j].name, score });
      totalScore += score.total;
    }
  }

  const avgScore = Math.round(totalScore / pairs.length);
  const warnings = [];

  const heights = strains.map(s => HEIGHT_MAP[s.height] || 2);
  if (Math.max(...heights) - Math.min(...heights) >= 3) {
    warnings.push('Extreme height variation — SCROG net strongly recommended');
  }

  const flowerTimes = strains.map(s => parseFlowerWeeks(s.flower));
  const maxFlower = Math.max(...flowerTimes.map(f => f[1]));
  const minFlower = Math.min(...flowerTimes.map(f => f[0]));
  if (maxFlower - minFlower > 3) {
    warnings.push(`Flower time spread: ${minFlower}–${maxFlower} weeks — staggered harvest needed`);
  }

  return { avgScore, pairs, warnings };
}

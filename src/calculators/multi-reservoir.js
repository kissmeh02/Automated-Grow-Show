/**
 * @module calculators/multi-reservoir — Multi-reservoir support for perpetual grows.
 * Perpetual setups run separate veg + flower reservoirs with different nutrient profiles.
 */

import { calcDose, getProfileForWeek } from './dosing.js';
import { DOSING_PROFILES } from '../config/dosing.js';
import { SEEDS } from '../data/seeds.js';
import { MIN_RESERVOIR_PER_STRAIN } from '../config/constants.js';

/**
 * @typedef {Object} ReservoirConfig
 * @property {string} id - 'veg' or 'flower'
 * @property {string} label
 * @property {number} liters - Volume in liters
 * @property {number} representativeWeek - Week number for dosing profile
 * @property {string} stage - Current grow stage
 */

/**
 * @typedef {Object} MultiResResult
 * @property {ReservoirConfig[]} reservoirs
 * @property {import('./dosing.js').DoseResult[]} doses
 * @property {number} totalVolumeLiters
 */

/**
 * Determine reservoir configuration based on grow style.
 * @param {string} style - Grow style (perpetual, batch, auto, sog, scrog)
 * @param {number} totalResLiters - Total reservoir volume from metrics
 * @param {string} medium
 * @returns {MultiResResult}
 */
export function calcMultiReservoir(style, totalResLiters, medium) {
  if (style === 'perpetual') {
    return buildDualReservoir(totalResLiters, medium);
  }
  return buildSingleReservoir(totalResLiters, medium, style);
}

/**
 * Build dual veg + flower reservoir config for perpetual grows.
 * Veg gets 40% volume, flower gets 60% (more plants in flower at any time).
 */
function buildDualReservoir(totalLiters, medium) {
  const vegLiters = Math.round(totalLiters * 0.4);
  const flowerLiters = totalLiters - vegLiters;

  const reservoirs = [
    {
      id: 'veg', label: 'Vegetative Reservoir',
      liters: vegLiters, representativeWeek: 5, stage: 'Late Veg'
    },
    {
      id: 'flower', label: 'Flower Reservoir',
      liters: flowerLiters, representativeWeek: 10, stage: 'Early Flower'
    }
  ];

  const doses = reservoirs.map(r =>
    calcDose({ week: r.representativeWeek, reservoirLiters: r.liters, medium })
  );

  return { reservoirs, doses, totalVolumeLiters: totalLiters };
}

/** Build single reservoir config for non-perpetual styles. */
function buildSingleReservoir(totalLiters, medium, style) {
  const week = style === 'auto' ? 6 : 8;
  const profile = getProfileForWeek(week);

  const reservoirs = [{
    id: 'main', label: 'Main Reservoir',
    liters: totalLiters, representativeWeek: week,
    stage: profile ? profile.stage : 'Transition'
  }];

  const doses = [calcDose({ week, reservoirLiters: totalLiters, medium })];

  return { reservoirs, doses, totalVolumeLiters: totalLiters };
}

/**
 * Build strain-based reservoir groups.
 * Groups strains by type + similar flower time into shared reservoirs.
 * @param {string[]} selectedSeeds - Strain names from state
 * @param {number} totalResLiters - Total reservoir volume
 * @param {string} medium
 * @returns {MultiResResult}
 */
export function calcStrainReservoirs(selectedSeeds, totalResLiters, medium) {
  const strains = selectedSeeds.map(n => SEEDS.find(s => s.name === n)).filter(Boolean);

  if (strains.length <= 1) {
    return buildSingleReservoir(totalResLiters, medium, 'batch');
  }

  const groups = groupStrainsByProfile(strains);
  const litersPerGroup = Math.max(
    MIN_RESERVOIR_PER_STRAIN,
    Math.floor(totalResLiters / groups.length)
  );

  const reservoirs = groups.map((group, i) => ({
    id: `strain-group-${i + 1}`,
    label: group.strains.map(s => s.name).join(' + '),
    liters: litersPerGroup,
    representativeWeek: group.repWeek,
    stage: getProfileForWeek(group.repWeek)?.stage || 'Transition'
  }));

  const doses = reservoirs.map(r =>
    calcDose({ week: r.representativeWeek, reservoirLiters: r.liters, medium })
  );

  return { reservoirs, doses, totalVolumeLiters: litersPerGroup * groups.length };
}

/**
 * Group strains by type and flower time similarity.
 * Strains of the same type with flower times within 2 weeks share a group.
 */
function groupStrainsByProfile(strains) {
  const groups = [];

  for (const strain of strains) {
    const flowerWeeks = parseFlower(strain.flower);
    const match = groups.find(g =>
      g.type === strain.type && Math.abs(g.avgFlower - flowerWeeks) <= 2
    );

    if (match) {
      match.strains.push(strain);
      match.avgFlower = (match.avgFlower + flowerWeeks) / 2;
    } else {
      groups.push({
        type: strain.type,
        strains: [strain],
        avgFlower: flowerWeeks,
        repWeek: Math.round(flowerWeeks / 2) + 4
      });
    }
  }

  return groups;
}

/** Parse "8-9w" to average weeks number */
function parseFlower(flower) {
  const nums = flower.match(/\d+/g);
  if (!nums) return 8;
  return nums.length > 1
    ? (parseInt(nums[0]) + parseInt(nums[1])) / 2
    : parseInt(nums[0]);
}

/**
 * Calculate combined daily nutrient consumption across all reservoirs.
 * @param {MultiResResult} multiRes
 * @returns {number} Total ml consumed per day across all reservoirs
 */
export function calcDailyConsumption(multiRes) {
  let totalMlPerDay = 0;

  for (let i = 0; i < multiRes.reservoirs.length; i++) {
    const dose = multiRes.doses[i];
    if (!dose || dose.isFlush) continue;

    const profile = getProfileForWeek(multiRes.reservoirs[i].representativeWeek);
    if (!profile || profile.dosingIntervalHours <= 0) continue;

    const dosesPerDay = 24 / profile.dosingIntervalHours;
    totalMlPerDay += dose.totalDoseMl * dosesPerDay;
  }

  return Math.round(totalMlPerDay);
}

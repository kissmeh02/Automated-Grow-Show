/** @module config/dosing — Dosing profiles, pump specs, thresholds, and mixing rules */

/** GH Flora Series mixing order — MUST be followed to prevent nutrient lockout */
export const MIXING_ORDER = [
  { id: 'calimagic', name: 'CaliMagic', waitSeconds: 30 },
  { id: 'micro', name: 'Flora Micro', waitSeconds: 60 },
  { id: 'gro', name: 'Flora Gro', waitSeconds: 60 },
  { id: 'bloom', name: 'Flora Bloom', waitSeconds: 60 },
  { id: 'koolbloom', name: 'Kool Bloom', waitSeconds: 30 },
  { id: 'phdown', name: 'pH Down', waitSeconds: 120 },
  { id: 'phup', name: 'pH Up', waitSeconds: 120 }
];

/**
 * Dosing profiles per grow stage.
 * ml values are per 4L of reservoir water (scale linearly).
 * @typedef {Object} DosingProfile
 * @property {string} stage
 * @property {number[]} weekRange - [start, end] inclusive
 * @property {number} micro - ml per 4L
 * @property {number} gro - ml per 4L
 * @property {number} bloom - ml per 4L
 * @property {number} calimagic - ml per 4L
 * @property {number} koolbloom - ml per 4L (0 = none)
 * @property {{min: number, max: number}} targetEc
 * @property {{min: number, max: number}} targetPh
 * @property {number} dosingIntervalHours
 */

/** @type {DosingProfile[]} */
export const DOSING_PROFILES = [
  {
    stage: 'Seedling', weekRange: [1, 2],
    micro: 0, gro: 0, bloom: 0, calimagic: 0, koolbloom: 0,
    targetEc: { min: 0.2, max: 0.6 },
    targetPh: { min: 6.0, max: 6.2 },
    dosingIntervalHours: 0
  },
  {
    stage: 'Early Veg', weekRange: [3, 4],
    micro: 4, gro: 4, bloom: 1, calimagic: 2, koolbloom: 0,
    targetEc: { min: 0.8, max: 1.2 },
    targetPh: { min: 6.0, max: 6.5 },
    dosingIntervalHours: 6
  },
  {
    stage: 'Late Veg', weekRange: [5, 6],
    micro: 5, gro: 5, bloom: 2, calimagic: 3, koolbloom: 0,
    targetEc: { min: 1.2, max: 1.6 },
    targetPh: { min: 6.0, max: 6.5 },
    dosingIntervalHours: 6
  },
  {
    stage: 'Transition', weekRange: [7, 8],
    micro: 5, gro: 3, bloom: 4, calimagic: 2, koolbloom: 1,
    targetEc: { min: 1.4, max: 1.8 },
    targetPh: { min: 5.8, max: 6.2 },
    dosingIntervalHours: 5
  },
  {
    stage: 'Early Flower', weekRange: [9, 11],
    micro: 4, gro: 1, bloom: 6, calimagic: 2, koolbloom: 2,
    targetEc: { min: 1.6, max: 2.0 },
    targetPh: { min: 5.8, max: 6.2 },
    dosingIntervalHours: 4
  },
  {
    stage: 'Mid Flower', weekRange: [12, 13],
    micro: 3, gro: 0, bloom: 8, calimagic: 1, koolbloom: 3,
    targetEc: { min: 1.8, max: 2.2 },
    targetPh: { min: 5.8, max: 6.2 },
    dosingIntervalHours: 4
  },
  {
    stage: 'Flush', weekRange: [14, 16],
    micro: 0, gro: 0, bloom: 0, calimagic: 0, koolbloom: 0,
    targetEc: { min: 0.0, max: 0.4 },
    targetPh: { min: 6.0, max: 6.0 },
    dosingIntervalHours: 0
  }
];

/** Peristaltic pump specifications */
export const PUMP_SPECS = {
  flowRateMlPerMin: 100,
  minDoseMl: 0.5,
  maxDoseMlPerEvent: 50,
  calibrationIntervalDays: 14
};

/**
 * Medium-specific dosing modifiers.
 * Multipliers applied to base ml values.
 * @type {Record<string, {ecMultiplier: number, calimagicMultiplier: number, phTolerance: number, notes: string}>}
 */
export const MEDIUM_MODIFIERS = {
  coco:  { ecMultiplier: 1.0, calimagicMultiplier: 1.5, phTolerance: 0.2, notes: 'Coco buffers Ca/Mg — always add extra CaliMagic' },
  soil:  { ecMultiplier: 0.7, calimagicMultiplier: 0.5, phTolerance: 0.5, notes: 'Soil buffers pH naturally — wider tolerance, lower EC' },
  dwc:   { ecMultiplier: 1.0, calimagicMultiplier: 1.0, phTolerance: 0.15, notes: 'Roots submerged — tightest EC/pH control required' },
  nft:   { ecMultiplier: 0.9, calimagicMultiplier: 1.0, phTolerance: 0.15, notes: 'Thin film — EC drifts fast, frequent dosing needed' },
  ebb:   { ecMultiplier: 0.95, calimagicMultiplier: 1.0, phTolerance: 0.2, notes: 'Flood cycles mix well — moderate control' },
  aero:  { ecMultiplier: 0.85, calimagicMultiplier: 1.0, phTolerance: 0.1, notes: 'Fine mist — lowest EC tolerance, highest precision needed' }
};

/**
 * Water source profiles.
 * @typedef {Object} WaterSource
 * @property {string} name
 * @property {number} baseEc - Starting EC before nutrients
 * @property {number} basePh
 * @property {number} hardnessPpm - Ca/Mg content in ppm
 * @property {string} notes
 */

/** @type {WaterSource[]} */
export const WATER_SOURCES = [
  { name: 'RO/Distilled', baseEc: 0.0, basePh: 7.0, hardnessPpm: 0, notes: 'Blank slate — must add full CaliMagic' },
  { name: 'Soft Tap (<150 ppm)', baseEc: 0.2, basePh: 7.2, hardnessPpm: 80, notes: 'Good base — reduce CaliMagic by 25%' },
  { name: 'Medium Tap (150-300 ppm)', baseEc: 0.4, basePh: 7.5, hardnessPpm: 200, notes: 'Reduce CaliMagic by 50%, watch for buildup' },
  { name: 'Hard Tap (300+ ppm)', baseEc: 0.6, basePh: 7.8, hardnessPpm: 350, notes: 'Skip CaliMagic entirely — consider RO filter' },
  { name: 'Well Water', baseEc: 0.3, basePh: 7.4, hardnessPpm: 150, notes: 'Highly variable — test weekly' }
];

/** Alarm thresholds for safety lockouts */
export const ALARM_THRESHOLDS = {
  ecMax: 3.0,
  ecMin: 0.0,
  phMax: 7.5,
  phMin: 4.5,
  tempMaxC: 35,
  tempMinC: 10,
  reservoirMinLiters: 10,
  maxDosePerHourMl: 100,
  sensorFaultTimeoutSeconds: 300
};

/** Drain-to-waste vs recirculating mode configs */
export const DOSING_MODES = {
  recirculating: {
    name: 'Recirculating',
    topOffWithPlainWater: true,
    fullResChangeDays: 7,
    notes: 'Top off with plain pH water between feedings. Full change weekly.'
  },
  drainToWaste: {
    name: 'Drain-to-Waste',
    topOffWithPlainWater: false,
    fullResChangeDays: 0,
    runoffTargetPercent: 20,
    notes: 'Mix fresh each feed. Target 20% runoff to prevent salt buildup.'
  }
};

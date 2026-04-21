/**
 * @module app — Main application entry point.
 * Owns the global state, orchestrates config updates, and attaches
 * functions to window for inline onclick handlers.
 *
 * @typedef {Object} GrowState
 * @property {number} plants
 * @property {string} medium
 * @property {string} style
 * @property {number} potSize
 * @property {string} light
 * @property {string} level
 * @property {string[]} selectedSeeds
 */

import { DEFAULT_STATE, MEDIUM_DESCRIPTIONS, STYLE_DESCRIPTIONS, POT_SIZE_DESCRIPTIONS, LIGHT_DESCRIPTIONS, LEVEL_DESCRIPTIONS, TENT_SIZE_DESCRIPTIONS } from './config/defaults.js';
import { calcMetrics } from './calculators/metrics.js';
import { renderConfiguratorOutput } from './renderers/configurator.js';
import { renderSpaceOutput } from './renderers/space.js';
import { renderBom } from './renderers/bom.js';
import { switchTab } from './ui/tabs.js';
import { renderSeeds, toggleSeed, filterByType, filterSeeds } from './renderers/seeds.js';

/** @type {GrowState} */
const state = { ...DEFAULT_STATE, selectedSeeds: [] };

/** @returns {GrowState} */
export function getState() {
  return state;
}

/**
 * Read current configuration values from DOM inputs.
 * @returns {{ plants: number, medium: string, style: string, potSize: number, light: string, level: string }}
 */
function readConfigFromDom() {
  return {
    plants: parseInt(document.getElementById('plant-slider').value),
    medium: document.getElementById('cfg-medium').value,
    style: document.getElementById('cfg-style').value,
    potSize: parseInt(document.getElementById('cfg-potsize').value),
    light: document.getElementById('cfg-light').value,
    level: document.getElementById('cfg-level').value,
    tentSize: document.getElementById('cfg-tentsize').value
  };
}

/**
 * Apply config values to the state object.
 * @param {{ plants: number, medium: string, style: string, potSize: number, light: string, level: string }} values
 */
function applyConfig(values) {
  state.plants = values.plants;
  state.medium = values.medium;
  state.style = values.style;
  state.potSize = values.potSize;
  state.light = values.light;
  state.level = values.level;
  state.tentSize = values.tentSize;
}

/**
 * Write computed metrics to the metrics bar DOM elements.
 * @param {number} plantCount
 * @param {import('./calculators/metrics.js').GrowMetrics} metrics
 */
function renderMetricsBar(plantCount, metrics) {
  document.getElementById('slider-val').textContent = plantCount;
  document.getElementById('hdr-count').textContent = plantCount;
  document.getElementById('m-plants').textContent = plantCount;
  document.getElementById('m-tents').textContent = metrics.tents;
  document.getElementById('m-sqft').textContent = metrics.totalSqft;
  document.getElementById('m-yield').textContent = metrics.estYield.toLocaleString();
  document.getElementById('m-watts').textContent = metrics.totalWatts.toLocaleString();
  document.getElementById('m-weeks').textContent = metrics.weeks;
  document.getElementById('m-res').textContent = metrics.resVol;
  document.getElementById('m-cost').textContent = metrics.baseCost.toLocaleString();
  document.getElementById('m-power-mo').textContent = '$' + metrics.powerMo;
}

/** Write description text for each config dropdown. */
function renderDescriptions() {
  document.getElementById('medium-desc').textContent = MEDIUM_DESCRIPTIONS[state.medium] || '';
  document.getElementById('style-desc').textContent = STYLE_DESCRIPTIONS[state.style] || '';
  document.getElementById('potsize-desc').textContent = POT_SIZE_DESCRIPTIONS[state.potSize] || '';
  document.getElementById('light-desc').textContent = LIGHT_DESCRIPTIONS[state.light] || '';
  document.getElementById('level-desc').textContent = LEVEL_DESCRIPTIONS[state.level] || '';
  document.getElementById('tentsize-desc').textContent = TENT_SIZE_DESCRIPTIONS[state.tentSize] || '';
}

/**
 * Main config update orchestrator.
 * Reads DOM -> updates state -> recalculates -> renders.
 */
export function updateConfig() {
  const values = readConfigFromDom();
  applyConfig(values);

  const metrics = calcMetrics(values.plants, state);

  renderMetricsBar(values.plants, metrics);
  renderDescriptions();

  document.getElementById('calc-output').innerHTML = renderConfiguratorOutput(values.plants, metrics);
  document.getElementById('space-output').innerHTML = renderSpaceOutput(values.plants, metrics);
  document.getElementById('bom-output').innerHTML = renderBom(values.plants, metrics);
}

/**
 * Set the plant slider to a preset value and update.
 * @param {number} count
 */
export function setPlants(count) {
  document.getElementById('plant-slider').value = count;
  updateConfig();
}

/** Initialize the app on DOM ready. */
function init() {
  updateConfig();
}

// Attach functions to window for inline onclick handlers in HTML
window.switchTab = switchTab;
window.updateConfig = updateConfig;
window.setPlants = setPlants;
window.toggleSeed = toggleSeed;
window.filterByType = filterByType;
window.filterSeeds = filterSeeds;

window.addEventListener('DOMContentLoaded', init);

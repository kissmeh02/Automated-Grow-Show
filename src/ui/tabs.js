/**
 * @module ui/tabs — Tab switching and renderer dispatch.
 */

import { getState } from '../app.js';
import { calcMetrics } from '../calculators/metrics.js';
import { renderSeeds } from '../renderers/seeds.js';
import { renderLifecycle } from '../renderers/lifecycle.js';
import { renderEnvironment } from '../renderers/environment.js';
import { renderNutrients } from '../renderers/nutrients.js';
import { renderAutomation } from '../renderers/automation.js';
import { renderHarvest } from '../renderers/harvest.js';
import { renderDiy } from '../renderers/diy.js';
import { renderLegal } from '../renderers/legal.js';

/**
 * Map of tab IDs to their render functions.
 * Each function writes to the appropriate DOM element.
 */
const TAB_RENDERERS = {
  seeds: () => renderSeeds(),
  lifecycle: () => {
    document.getElementById('lifecycle-output').innerHTML = renderLifecycle();
  },
  environment: () => {
    document.getElementById('environment-output').innerHTML = renderEnvironment();
  },
  nutrients: () => {
    document.getElementById('nutrients-output').innerHTML = renderNutrients();
  },
  automation: () => {
    const state = getState();
    const metrics = calcMetrics(state.plants, state);
    document.getElementById('automation-output').innerHTML = renderAutomation(state.plants, metrics);
  },
  harvest: () => {
    const state = getState();
    const metrics = calcMetrics(state.plants, state);
    document.getElementById('harvest-output').innerHTML = renderHarvest(metrics);
  },
  diy: () => {
    document.getElementById('diy-output').innerHTML = renderDiy();
  },
  legal: () => {
    const state = getState();
    document.getElementById('legal-output').innerHTML = renderLegal(state.plants);
  }
};

/**
 * Switch to a tab by ID, toggling active classes and rendering content.
 * @param {string} tabId — The tab identifier (e.g. 'seeds', 'lifecycle')
 */
export function switchTab(tabId) {
  document.querySelectorAll('.tab-content')
    .forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-btn')
    .forEach(b => b.classList.remove('active'));

  const tabElement = document.getElementById('tab-' + tabId);
  if (tabElement) tabElement.classList.add('active');

  document.querySelectorAll('.tab-btn').forEach(btn => {
    const onclick = btn.getAttribute('onclick');
    if (onclick && onclick.includes("'" + tabId + "'")) {
      btn.classList.add('active');
    }
  });

  const renderer = TAB_RENDERERS[tabId];
  if (renderer) renderer();

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

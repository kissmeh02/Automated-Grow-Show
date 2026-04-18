/** @module renderers/space — Space layout and canopy grid renderer */

import { getTentConfig } from '../calculators/metrics.js';

const CANOPY_COLORS = ['#00ff87', '#00c466', '#00a050'];

/**
 * Build a grid of colored circles representing plants in the canopy.
 * @param {number} plantCount - Number of plants
 * @returns {string} HTML string for the grid
 */
function buildCanopyGrid(plantCount) {
  const cols = plantCount <= 4 ? 2
    : plantCount <= 9 ? 3
    : plantCount <= 16 ? 4
    : plantCount <= 25 ? 5
    : plantCount <= 36 ? 6
    : plantCount <= 49 ? 7
    : plantCount <= 64 ? 8
    : 10;

  let cells = '';
  for (let i = 0; i < plantCount; i++) {
    const color = CANOPY_COLORS[Math.floor(Math.random() * CANOPY_COLORS.length)];
    cells += `<div style="width:36px;height:36px;border-radius:50%;background:${color};`
      + `display:flex;align-items:center;justify-content:center;font-size:9px;`
      + `font-family:var(--mono);color:#050f05;font-weight:700;">${i + 1}</div>`;
  }

  return `<div style="display:inline-grid;grid-template-columns:repeat(${cols},40px);gap:4px;margin-top:8px;">`
    + cells + `</div>`;
}

/**
 * Render the space-layout tab output.
 * @param {number} plantCount - Number of plants
 * @param {{totalSqft: number}} metrics - Calculated metrics
 * @returns {string} HTML string
 */
export function renderSpaceOutput(plantCount, metrics) {
  const tc = getTentConfig(plantCount);
  const grid = buildCanopyGrid(plantCount);

  return `<div class="callout info"><strong>Configuration for ${plantCount} plants:</strong> ${tc.layout}. ${tc.size}. ${tc.leds}.</div>`
    + `<div class="sec-head" style="margin-top:28px;"><span class="sec-num">&rarr;</span>`
    + `<span class="sec-title" style="font-size:24px;">CANOPY GRID</span></div>`
    + grid
    + `<div style="font-family:var(--mono);font-size:10px;color:var(--text-dim);margin-top:8px;">`
    + `${plantCount} plants — ${metrics.totalSqft} sqft canopy</div>`;
}

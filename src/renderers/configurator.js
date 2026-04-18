/** @module renderers/configurator — Configurator summary output panel */

import { getTentConfig } from '../calculators/metrics.js';
import { PERSONAL_PLANT_LIMIT, CIRCUIT_CAPACITY_WATTS } from '../config/constants.js';

/**
 * Render the calculated-requirements cards for the configurator tab.
 * @param {number} plantCount - Number of plants
 * @param {{totalSqft: number, tents: number, totalWatts: number, estYield: number, baseCost: number, powerMo: number}} metrics - Calculated metrics
 * @returns {string} HTML string
 */
export function renderConfiguratorOutput(plantCount, metrics) {
  const overLimit = plantCount > PERSONAL_PLANT_LIMIT;
  const legalText = overLimit
    ? `<span style="color:var(--amber)">Exceeds personal ${PERSONAL_PLANT_LIMIT}-plant household limit — requires Health Canada license</span>`
    : `<span style="color:var(--green)">Within personal legal limit (${PERSONAL_PLANT_LIMIT} plants)</span>`;

  const tc = getTentConfig(plantCount);
  const circuits = Math.ceil(metrics.totalWatts / CIRCUIT_CAPACITY_WATTS);
  const diyCost = Math.round(metrics.baseCost * 0.65);
  const annualYield = Math.round(metrics.estYield * 52 / 10);

  return `<div class="callout ${overLimit ? 'warn' : ''}"><strong>Legal Status:</strong> ${legalText}</div>`
    + `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;margin-top:20px;">`
    + `<div class="card"><div class="card-tag">Space Required</div><div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);line-height:2.2;">`
    + `<div>Total canopy: <span style="color:var(--green)">${metrics.totalSqft} sq ft</span></div>`
    + `<div>Tents: <span style="color:var(--amber)">${metrics.tents} x ${tc.size}</span></div>`
    + `<div>Layout: <span style="color:var(--text-bright)">${tc.layout}</span></div></div></div>`
    + `<div class="card"><div class="card-tag">Power & Lighting</div><div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);line-height:2.2;">`
    + `<div>Total draw: <span style="color:var(--amber)">${metrics.totalWatts}W</span></div>`
    + `<div>Circuits: <span style="color:var(--green)">${circuits} x 15A</span></div>`
    + `<div>LEDs: <span style="color:var(--text-bright)">${tc.leds}</span></div>`
    + `<div>Monthly power: <span style="color:var(--amber)">~$${metrics.powerMo} CAD</span></div></div></div>`
    + `<div class="card"><div class="card-tag">Yield Projection</div><div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);line-height:2.2;">`
    + `<div>Per plant: <span style="color:var(--green)">${Math.round(metrics.estYield / plantCount)}g</span></div>`
    + `<div>Per harvest: <span style="color:var(--green)">${metrics.estYield.toLocaleString()}g</span></div>`
    + `<div>Annual: <span style="color:var(--green)">${annualYield.toLocaleString()}g</span></div></div></div>`
    + `<div class="card"><div class="card-tag">Budget Estimate</div><div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);line-height:2.2;">`
    + `<div>Setup: <span style="color:var(--amber)">~$${metrics.baseCost.toLocaleString()} CAD</span></div>`
    + `<div>DIY: <span style="color:var(--green)">~$${diyCost.toLocaleString()} CAD</span></div>`
    + `<div>Monthly: <span style="color:var(--text-bright)">~$${metrics.powerMo + 80} CAD</span></div></div></div>`
    + `</div>`;
}

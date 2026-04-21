/**
 * @module renderers/dosing-stock — Stock solution dilution panel renderer.
 */

import { calcDose } from '../calculators/dosing.js';
import { buildStockPlan, calcStockDuration, STOCK_PRESETS } from '../calculators/stock-solution.js';
import { DOSING_PROFILES } from '../config/dosing.js';

/**
 * Render the stock solution dilution reference panel.
 * @param {number} resVol - Reservoir volume
 * @param {string} medium - Growing medium
 * @returns {string} HTML string
 */
export function renderStockSolution(resVol, medium) {
  const dose = calcDose({ week: 10, reservoirLiters: resVol, medium });
  if (!dose || dose.isFlush) return '';

  const profile = DOSING_PROFILES.find(p => p.stage === 'Early Flower');
  const intervalHours = profile ? profile.dosingIntervalHours : 4;

  const presetRows = STOCK_PRESETS.map(preset => {
    const config = { ...preset, reservoirLiters: resVol };
    const plan = buildStockPlan(dose.mlPerPump, config);
    const days = calcStockDuration(
      plan.micro ? plan.micro.dosesPerTank : 0,
      intervalHours
    );

    const channelCells = ['micro', 'gro', 'bloom', 'calimagic', 'koolbloom']
      .map(ch => {
        const p = plan[ch];
        return `<td>${p ? p.rawMlPerTank.toFixed(0) + 'ml' : '-'}</td>`;
      }).join('');

    return `<tr><td class="highlight">${preset.name}</td>`
      + `<td>${preset.concentrateRatio}:1</td>`
      + channelCells
      + `<td class="green">${days > 0 ? days + 'd' : '-'}</td></tr>`;
  }).join('');

  return `<div class="card" style="margin-top:16px;"><div class="card-tag">Stock Solution Dilution (Early Flower, ${resVol}L)</div>`
    + `<div class="callout info" style="margin-bottom:10px;"><strong>Stock solutions</strong> pre-dilute raw nutrients into tanks. Pumps draw from stock instead of raw bottles for finer volumetric control and less pump wear.</div>`
    + `<div class="tbl-wrap"><table>`
    + `<tr><th>Preset</th><th>Ratio</th><th>Micro</th><th>Gro</th><th>Bloom</th><th>CalMag</th><th>KoolB</th><th>Lasts</th></tr>`
    + presetRows
    + `</table></div>`
    + `<div style="margin-top:8px;font-family:var(--mono);font-size:10px;color:var(--text-dim);">`
    + `Raw ml = amount of nutrient concentrate to add to stock tank. "Lasts" = days at ${intervalHours}h dosing interval.</div>`
    + `</div>`;
}

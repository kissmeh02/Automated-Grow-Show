/**
 * @module renderers/dosing-multi-res — Multi-reservoir panel renderer.
 */

import { calcMultiReservoir, calcDailyConsumption, calcStrainReservoirs } from '../calculators/multi-reservoir.js';
import { getState } from '../app.js';
import { renderStatBox } from './dosing-shared.js';

/**
 * Render the multi-reservoir configuration panel.
 * Uses strain-based splitting when seeds are selected, otherwise style-based.
 * @param {string} style - Grow style
 * @param {number} resVol - Total reservoir volume
 * @param {string} medium
 * @returns {string} HTML string
 */
export function renderMultiReservoir(style, resVol, medium) {
  const state = getState();
  const hasStrains = state.selectedSeeds && state.selectedSeeds.length > 1;

  const multiRes = hasStrains
    ? calcStrainReservoirs(state.selectedSeeds, resVol, medium)
    : calcMultiReservoir(style, resVol, medium);
  const dailyMl = calcDailyConsumption(multiRes);
  const isPerpetual = style === 'perpetual';

  const resCards = multiRes.reservoirs.map((r, i) => {
    const dose = multiRes.doses[i];
    const doseTotal = dose ? dose.totalDoseMl : 0;
    const isFlush = dose ? dose.isFlush : false;

    return `<div class="card"><div class="card-tag">${r.label}</div>`
      + `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:8px;margin-bottom:8px;">`
      + renderStatBox(r.liters + 'L', '', 'VOLUME')
      + renderStatBox(r.stage, '', 'STAGE')
      + renderStatBox(isFlush ? '-' : doseTotal + 'ml', '', 'PER DOSE')
      + `</div>`
      + (dose && !isFlush ? renderPumpBreakdown(dose) : '<div class="callout info">Flush stage — plain pH water only</div>')
      + `</div>`;
  }).join('');

  return `<div class="card" style="margin-top:16px;">`
    + `<div class="card-tag">Reservoir Configuration — ${hasStrains ? multiRes.reservoirs.length + ' Strain Groups' : isPerpetual ? 'Dual (Veg + Flower)' : 'Single'}</div>`
    + (hasStrains
      ? `<div class="callout info" style="margin-bottom:12px;"><strong>Strain-based reservoirs:</strong> ${state.selectedSeeds.length} strains grouped by type and flower time. Each group gets its own reservoir with tailored dosing.</div>`
      : isPerpetual
        ? `<div class="callout info" style="margin-bottom:12px;"><strong>Perpetual mode:</strong> Veg reservoir (40%) runs Late Veg profile. Flower reservoir (60%) runs Early Flower profile. Each dosed independently.</div>`
        : `<div class="callout info" style="margin-bottom:12px;"><strong>Single reservoir:</strong> All plants share one reservoir. Stage-appropriate dosing.</div>`)
    + `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;">`
    + resCards + `</div>`
    + `<div style="margin-top:12px;font-family:var(--mono);font-size:11px;color:var(--text-dim);">`
    + `Total daily consumption: <span style="color:var(--amber);">${dailyMl}ml/day</span> across ${multiRes.reservoirs.length} reservoir(s)</div>`
    + `</div>`;
}

/** Render per-pump breakdown for a dose */
function renderPumpBreakdown(dose) {
  const pumps = Object.entries(dose.mlPerPump)
    .filter(([, ml]) => ml > 0)
    .map(([pump, ml]) =>
      `<span style="color:var(--text-dim);font-family:var(--mono);font-size:10px;">${pump}: <span style="color:var(--green);">${ml}ml</span></span>`
    ).join(' &nbsp; ');

  return `<div style="margin-top:6px;">${pumps}</div>`;
}

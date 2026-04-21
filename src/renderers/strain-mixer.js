/**
 * @module renderers/strain-mixer — Strain combination advisor renderer.
 * Shows compatibility scores, best companions, and mix analysis for selected seeds.
 */

import { getState } from '../app.js';
import { SEEDS } from '../data/seeds.js';
import { findBestCompanions, scoreMix } from '../calculators/strain-mixer.js';

/**
 * Render the strain mixer panel inside the seed database tab.
 * @returns {string} HTML string
 */
export function renderStrainMixer() {
  const state = getState();
  const selected = state.selectedSeeds;

  if (selected.length === 0) {
    return `<div class="card" style="margin-top:24px;"><div class="card-tag">Strain Mixer</div>`
      + `<div class="callout info">Select strains above to see compatibility scores and recommended pairings.</div></div>`;
  }

  let html = '';

  if (selected.length === 1) {
    html = renderSingleCompanions(selected[0]);
  } else {
    html = renderMixAnalysis(selected);
  }

  return `<div style="margin-top:24px;">`
    + `<div class="sec-head"><span class="sec-num">&rarr;</span>`
    + `<span class="sec-title" style="font-size:24px;">STRAIN MIXER</span></div>`
    + html + `</div>`;
}

/** Render best companions for a single selected strain */
function renderSingleCompanions(strainName) {
  const companions = findBestCompanions(strainName, 6);

  const rows = companions.map(({ strain, score }) => {
    const scoreClass = score.total >= 80 ? 'green' : score.total >= 60 ? 'amber' : '';
    const notes = score.notes.length > 0 ? score.notes[0] : '-';

    return `<tr><td class="highlight">${strain.name}</td>`
      + `<td>${strain.type}</td>`
      + `<td class="${scoreClass}">${score.total}/100</td>`
      + `<td>${score.heightMatch}</td><td>${score.flowerSync}</td>`
      + `<td>${score.nutrientFit}</td><td>${score.effectComplement}</td>`
      + `<td style="font-size:10px;color:var(--text-dim);">${notes}</td></tr>`;
  }).join('');

  return `<div class="card"><div class="card-tag">Best Companions for ${strainName}</div>`
    + `<div class="tbl-wrap"><table>`
    + `<tr><th>Strain</th><th>Type</th><th>Score</th><th>Height</th><th>Flower</th><th>Nutrient</th><th>Effects</th><th>Notes</th></tr>`
    + rows + `</table></div></div>`;
}

/** Render full mix analysis for multiple selected strains */
function renderMixAnalysis(strainNames) {
  const mix = scoreMix(strainNames);

  const scoreClass = mix.avgScore >= 80 ? 'green' : mix.avgScore >= 60 ? 'amber' : 'red';
  const scoreLabel = mix.avgScore >= 80 ? 'EXCELLENT' : mix.avgScore >= 60 ? 'GOOD' : 'CHALLENGING';

  const pairRows = mix.pairs.map(({ a, b, score }) => {
    const cls = score.total >= 80 ? 'green' : score.total >= 60 ? 'amber' : '';
    return `<tr><td class="highlight">${a}</td><td class="highlight">${b}</td>`
      + `<td class="${cls}">${score.total}/100</td>`
      + `<td>${score.heightMatch}</td><td>${score.flowerSync}</td>`
      + `<td>${score.nutrientFit}</td><td>${score.effectComplement}</td></tr>`;
  }).join('');

  const warnings = mix.warnings.length > 0
    ? `<div class="callout warn" style="margin-top:10px;">${mix.warnings.map(w => `<div>${w}</div>`).join('')}</div>`
    : '';

  const strains = strainNames.map(n => SEEDS.find(s => s.name === n)).filter(Boolean);
  const summary = renderMixSummary(strains);

  return `<div class="card"><div class="card-tag">Mix Analysis — ${strainNames.length} Strains</div>`
    + `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin-bottom:16px;">`
    + `<div class="stat-box"><div class="stat-val" style="color:var(--${scoreClass});">${mix.avgScore}</div>`
    + `<div class="stat-unit">/100</div><div class="stat-label">AVG COMPAT</div></div>`
    + `<div class="stat-box"><div class="stat-val" style="color:var(--${scoreClass});">${scoreLabel}</div>`
    + `<div class="stat-label">RATING</div></div>`
    + `<div class="stat-box"><div class="stat-val">${mix.pairs.length}</div>`
    + `<div class="stat-label">PAIRS SCORED</div></div></div>`
    + warnings
    + `<div class="tbl-wrap" style="margin-top:12px;"><table>`
    + `<tr><th>Strain A</th><th>Strain B</th><th>Score</th><th>Height</th><th>Flower</th><th>Nutrient</th><th>Effects</th></tr>`
    + pairRows + `</table></div>`
    + summary + `</div>`;
}

/** Render aggregated mix summary stats */
function renderMixSummary(strains) {
  const types = {};
  strains.forEach(s => { types[s.type] = (types[s.type] || 0) + 1; });
  const typeStr = Object.entries(types).map(([t, c]) => `${c} ${t}`).join(', ');

  const allEffects = new Set();
  strains.forEach(s => s.effects.split(',').forEach(e => allEffects.add(e.trim())));

  const allFlavors = new Set();
  strains.forEach(s => s.flavors.split(',').forEach(f => allFlavors.add(f.trim())));

  return `<div style="margin-top:16px;font-family:var(--mono);font-size:11px;color:var(--text-dim);line-height:2;">`
    + `<div>Composition: <span style="color:var(--text-bright);">${typeStr}</span></div>`
    + `<div>Combined effects: <span style="color:var(--green);">${[...allEffects].join(', ')}</span></div>`
    + `<div>Flavor spectrum: <span style="color:var(--amber);">${[...allFlavors].join(', ')}</span></div></div>`;
}

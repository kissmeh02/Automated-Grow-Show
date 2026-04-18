/** @module renderers/legal — Canadian legal framework renderer */

import { PERSONAL_PLANT_LIMIT } from '../config/constants.js';

const PROVINCES = [
  ['Ontario', '4 plants', '19+', 'Not visible from public'],
  ['British Columbia', '4 plants', '19+', 'Not accessible to minors'],
  ['Alberta', '4 plants', '18+', 'Lowest age'],
  ['Quebec', '0 plants', '21+', 'Provincial ban'],
  ['Manitoba', '0 plants', '19+', 'Provincial ban'],
  ['Saskatchewan', '4 plants', '19+', 'Follows federal'],
  ['Nova Scotia', '4 plants', '19+', 'Follows federal'],
  ['New Brunswick', '4 plants', '19+', 'Follows federal'],
  ['PEI', '4 plants', '19+', 'Follows federal'],
  ['Newfoundland', '4 plants', '19+', 'Follows federal']
];

/**
 * Render the legal framework tab for Canadian cannabis cultivation.
 * @param {number} plantCount - Number of plants
 * @returns {string} HTML string
 */
export function renderLegal(plantCount) {
  const overLimit = plantCount > PERSONAL_PLANT_LIMIT;

  const statusCallout = `<div class="callout ${overLimit ? 'warn' : ''}">`
    + `<strong>Your config: ${plantCount} plants.</strong> `
    + (overLimit
      ? `Exceeds ${PERSONAL_PLANT_LIMIT}-plant limit. Requires Health Canada license.`
      : `Within personal ${PERSONAL_PLANT_LIMIT}-plant limit.`)
    + `</div>`;

  const legalCards = `<div class="legal-map" style="margin-bottom:28px;">`
    + `<div class="legal-card"><div class="legal-status legal-ok">FEDERAL - LEGAL</div>`
    + `<h3 style="color:var(--text-bright);">Cannabis Act</h3>`
    + `<p style="font-size:13px;color:var(--text-dim);">Adults 18+ may possess 30g and grow up to ${PERSONAL_PLANT_LIMIT} plants per household.</p></div>`
    + `<div class="legal-card"><div class="legal-status legal-warn">MICRO-CULTIVATION</div>`
    + `<h3 style="color:var(--text-bright);">5-200 Plants</h3>`
    + `<p style="font-size:13px;color:var(--text-dim);">Health Canada license required. ~$2,500+ CAD application. 12-18 month wait.</p></div>`
    + `</div>`;

  const provinceRows = PROVINCES.map(([prov, limit, age, notes]) => {
    const limitClass = limit === '0 plants' ? 'red' : 'green';
    return `<tr><td class="highlight">${prov}</td>`
      + `<td class="${limitClass}">${limit}</td>`
      + `<td>${age}</td><td>${notes}</td></tr>`;
  }).join('');

  const provinceTable = `<div class="tbl-wrap"><table>`
    + `<tr><th>Province</th><th>Limit</th><th>Age</th><th>Notes</th></tr>`
    + provinceRows + `</table></div>`;

  const dangerCallout = `<div class="callout danger" style="margin-top:20px;">`
    + `<strong>Important:</strong> Always verify current laws at canada.ca/cannabis before cultivating.</div>`;

  return statusCallout + legalCards + provinceTable + dangerCallout;
}

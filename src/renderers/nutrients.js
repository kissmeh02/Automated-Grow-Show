/** @module renderers/nutrients — Nutrient schedule renderer */

const NUTRIENT_SCHEDULE = [
  ['Seedling', '1-2', '-', '0.4-0.6', '6.0-6.2', 'Plain water', 'None'],
  ['Early Veg', '3-4', 'High N', '0.8-1.2', '6.0-6.5', 'Micro 4ml + Gro 4ml + Bloom 1ml', 'CaliMagic 2ml'],
  ['Late Veg', '5-6', 'Balanced', '1.2-1.6', '6.0-6.5', 'Micro 5ml + Gro 5ml + Bloom 2ml', 'CaliMagic 3ml'],
  ['Transition', '7-8', 'Shift P/K', '1.4-1.8', '5.8-6.2', 'Micro 5ml + Gro 3ml + Bloom 4ml', 'Kool Bloom'],
  ['Early Flower', '9-11', 'High P/K', '1.6-2.0', '5.8-6.2', 'Micro 4ml + Gro 1ml + Bloom 6ml', 'Liquid Kool Bloom'],
  ['Mid Flower', '12-13', 'Peak P/K', '1.8-2.2', '5.8-6.2', 'Micro 3ml + Gro 0ml + Bloom 8ml', 'Dry Kool Bloom'],
  ['Flush', '14-16', '-', '<0.4', '6.0', 'Plain pH water only', '-']
];

/**
 * Render the nutrients tab with info callout and feeding schedule table.
 * @returns {string} HTML string
 */
export function renderNutrients() {
  const rows = NUTRIENT_SCHEDULE.map(([stage, week, npk, ec, ph, flora, additives]) => {
    const ecClass = stage === 'Flush' ? ' style="color:var(--red)"'
      : ['Transition', 'Early Flower', 'Mid Flower'].includes(stage) ? ' class="amber"'
      : ' class="green"';
    const npkClass = ['Early Veg', 'Late Veg'].includes(stage) ? ' class="green"'
      : ['Transition', 'Early Flower', 'Mid Flower'].includes(stage) ? ' class="amber"'
      : '';

    return `<tr><td class="highlight">${stage}</td><td>${week}</td>`
      + `<td${npkClass}>${npk}</td><td${ecClass}>${ec}</td><td>${ph}</td>`
      + `<td>${flora}</td><td>${additives}</td></tr>`;
  }).join('');

  return `<div class="callout info"><strong>Recommended:</strong> GH Flora Series 3-part. Always start at 50% dose. pH is everything.</div>`
    + `<div class="tbl-wrap" style="margin-top:16px;"><table>`
    + `<tr><th>Stage</th><th>Week</th><th>N-P-K</th><th>EC</th><th>pH</th><th>GH Flora (per 4L)</th><th>Additives</th></tr>`
    + rows + `</table></div>`;
}

/** @module renderers/lifecycle — Lifecycle stages and weekly schedule renderer */

const LIFECYCLE_STATS = [
  { value: '7', unit: 'DAYS', label: 'Germination' },
  { value: '14-42', unit: 'DAYS', label: 'Vegetative' },
  { value: '56-77', unit: 'DAYS', label: 'Flowering' },
  { value: '7-14', unit: 'DAYS', label: 'Drying' },
  { value: '28-56', unit: 'DAYS', label: 'Curing' }
];

const WEEK_ROWS = [
  ['1', 'Germination', '-', '24-26', '70-80', '0.4', '6.0', 'Paper towel, heat mat, Rapid Rooter'],
  ['2', 'Seedling', '18/6', '24-26', '65-75', '0.4-0.6', '6.0-6.2', 'First true leaves. 300 PPFD.'],
  ['3-4', 'Early Veg', '18/6', '22-26', '55-65', '0.8-1.4', '6.0-6.5', 'Begin nutrients 25%. Start LST. 400-500 PPFD.'],
  ['5-6', 'Late Veg', '18/6', '22-26', '50-60', '1.4-1.8', '6.0-6.5', 'Transplant. SCROG weaving. 600 PPFD.'],
  ['7-8', 'Flip', '12/12', '20-25', '50-60', '1.4-2.0', '5.8-6.2', 'FLIP LIGHTS. Begin bloom nutes. Stretch phase.'],
  ['9-11', 'Early Flower', '12/12', '20-25', '45-55', '1.6-2.0', '5.8-6.2', 'Bud sites forming. Peak feeding. 800-900 PPFD.'],
  ['12-13', 'Mid Flower', '12/12', '18-23', '40-50', '1.8-2.2', '5.8-6.2', 'P-K boost. Trichome development. 1000 PPFD.'],
  ['14-15', 'Late Flower', '12/12', '18-22', '35-45', '0.4-0.8', '6.0', 'FLUSH. Trichome check daily.'],
  ['16', 'HARVEST', '-', '18-21', '55-60', '-', '-', 'Cut, trim, hang whole branches.'],
  ['17-18', 'DRY', 'Dark', '18-21', '55-60', '-', '-', 'Hang 7-14 days. Stems snap test.'],
  ['18-30', 'CURE', 'Dark', '15-18', '62', '-', '-', 'Mason jars + Boveda 62%. Burp schedule.']
];

/**
 * Render the lifecycle tab with stat boxes and week-by-week table.
 * @returns {string} HTML string
 */
export function renderLifecycle() {
  const statBoxes = LIFECYCLE_STATS.map(s =>
    `<div class="stat-box"><div class="stat-val">${s.value}</div>`
    + `<div class="stat-unit">${s.unit}</div>`
    + `<div class="stat-label">${s.label}</div></div>`
  ).join('');

  const stageClass = (stage) => {
    if (stage === 'HARVEST') return ' style="color:var(--red)"';
    if (['Flip', 'Early Flower', 'Mid Flower', 'Late Flower'].includes(stage)) return ' class="amber"';
    return '';
  };

  const lightClass = (light) => {
    if (light === '12/12') return ' class="amber"';
    return ' class="green"';
  };

  const rows = WEEK_ROWS.map(([wk, stage, light, temp, rh, ec, ph, actions]) =>
    `<tr><td class="highlight">${wk}</td>`
    + `<td${stageClass(stage)}>${stage}</td>`
    + `<td${lightClass(light)}>${light}</td>`
    + `<td class="green">${temp}</td>`
    + `<td>${rh}</td><td>${ec}</td><td>${ph}</td>`
    + `<td>${actions}</td></tr>`
  ).join('');

  return `<div class="stat-grid">${statBoxes}</div>`
    + `<div class="week-table-wrap"><table class="week-table">`
    + `<tr><th>Week</th><th>Stage</th><th>Light</th><th>Temp</th><th>RH %</th><th>EC</th><th>pH</th><th>Actions</th></tr>`
    + rows + `</table></div>`;
}

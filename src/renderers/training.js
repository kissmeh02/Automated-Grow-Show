/**
 * @module renderers/training — Plant training schedule and technique renderer.
 * Renders current week action card, full timeline, topping calculator, and SCROG coverage.
 */

import { getTrainingPlan, calcToppingSites, calcScrogCoverage } from '../calculators/training-schedule.js';

/**
 * Render the full training tab with current action, schedule, topping calc, and SCROG status.
 * @param {number} plantCount - Number of plants
 * @param {string} style - Growing style (e.g., 'scrog', 'sog', 'natural')
 * @param {number} week - Current grow week (1-16)
 * @returns {string} HTML string
 */
export function renderTraining(plantCount, style, week) {
  const safeWeek = week || 5;

  return renderCurrentWeek(style, safeWeek)
    + renderTrainingTimeline(style)
    + renderToppingCalc()
    + renderScrogStatus(plantCount, style);
}

/**
 * Render current week's training action card.
 * @param {string} style
 * @param {number} week
 * @returns {string} HTML string
 */
function renderCurrentWeek(style, week) {
  const plan = getTrainingPlan(style, week, 1);
  const riskColor = plan.riskLevel === 'low' ? 'green' : plan.riskLevel === 'medium' ? 'amber' : 'red';

  return `<div class="sec-head"><span class="sec-num">1</span>`
    + `<span class="sec-title">CURRENT WEEK TRAINING</span></div>`
    + `<div class="card"><div class="card-tag">Week ${week} Action</div>`
    + `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-bottom:12px;">`
    + `<div class="stat-box"><div class="stat-val" style="font-size:20px;">${plan.technique}</div>`
    + `<div class="stat-unit">&nbsp;</div><div class="stat-label">Technique</div></div>`
    + `<div class="stat-box"><div class="stat-val" style="color:var(--${riskColor});font-size:20px;">${plan.riskLevel.toUpperCase()}</div>`
    + `<div class="stat-unit">&nbsp;</div><div class="stat-label">Risk Level</div></div></div>`
    + `<div class="callout info"><strong>Instructions:</strong> ${plan.instructions}</div>`
    + `<div style="font-family:var(--mono);font-size:10px;color:var(--text-dim);margin-top:8px;">`
    + `Timing: ${plan.timing}</div></div>`;
}

/**
 * Render full training timeline table (weeks 1-16).
 * @param {string} style
 * @returns {string} HTML string
 */
function renderTrainingTimeline(style) {
  const weeks = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
  const rows = weeks.map(w => {
    const plan = getTrainingPlan(style, w, 1);
    const riskColor = plan.riskLevel === 'low' ? 'green'
      : plan.riskLevel === 'medium' ? 'amber' : '';
    return `<tr><td class="highlight">${w}</td>`
      + `<td>${plan.technique}</td>`
      + `<td style="font-size:10px;">${plan.instructions}</td>`
      + `<td class="${riskColor}">${plan.riskLevel}</td></tr>`;
  }).join('');

  return `<div class="sec-head"><span class="sec-num">2</span>`
    + `<span class="sec-title">TRAINING TIMELINE</span></div>`
    + `<div class="card"><div class="card-tag">Week-by-Week Schedule</div>`
    + `<div class="tbl-wrap"><table>`
    + `<tr><th>Week</th><th>Technique</th><th>Details</th><th>Risk</th></tr>`
    + `${rows}</table></div></div>`;
}

/**
 * Render topping calculator showing cola multiplier for 1-3 toppings.
 * @returns {string} HTML string
 */
function renderToppingCalc() {
  const results = [1, 2, 3].map(n => {
    const t = calcToppingSites(n);
    return `<tr><td class="highlight">${n}</td>`
      + `<td class="green">${t.colaCount}</td>`
      + `<td>${t.yieldMultiplier}x</td>`
      + `<td>${t.recoveryDays} days</td></tr>`;
  }).join('');

  return `<div class="sec-head"><span class="sec-num">3</span>`
    + `<span class="sec-title">TOPPING CALCULATOR</span></div>`
    + `<div class="card"><div class="card-tag">Cola Multiplier</div>`
    + `<div class="tbl-wrap"><table>`
    + `<tr><th>Toppings</th><th>Main Colas</th><th>Yield Multiplier</th><th>Recovery Time</th></tr>`
    + `${results}</table></div></div>`
    + `<div class="callout info">Each topping doubles the number of main colas but adds recovery time. `
    + `Top during veg only — never in flower.</div>`;
}

/**
 * Render SCROG coverage status with net fill percentage.
 * @param {number} plantCount
 * @param {string} style
 * @returns {string} HTML string
 */
function renderScrogStatus(plantCount, style) {
  const coverage = calcScrogCoverage(plantCount, plantCount * 4, 6);
  const statusColor = coverage.readyToFlip ? 'green' : 'amber';
  const statusText = coverage.readyToFlip ? 'READY TO FLIP' : 'KEEP VEGGING';

  return `<div class="sec-head"><span class="sec-num">4</span>`
    + `<span class="sec-title">SCROG COVERAGE</span></div>`
    + `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-bottom:16px;">`
    + `<div class="stat-box"><div class="stat-val">${coverage.coveragePercent}%</div>`
    + `<div class="stat-unit">&nbsp;</div><div class="stat-label">Net Coverage</div></div>`
    + `<div class="stat-box"><div class="stat-val" style="color:var(--${statusColor});">${statusText}</div>`
    + `<div class="stat-unit">&nbsp;</div><div class="stat-label">Status</div></div>`
    + `<div class="stat-box"><div class="stat-val">${coverage.plantsPerSquare}</div>`
    + `<div class="stat-unit">per sqft</div><div class="stat-label">Density</div></div></div>`
    + `<div class="callout ${coverage.readyToFlip ? 'info' : 'warn'}">Target 85%+ net coverage before flipping to flower for maximum yield.</div>`;
}

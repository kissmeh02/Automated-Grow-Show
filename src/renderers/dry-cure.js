/**
 * @module renderers/dry-cure — Dry room environment and cure schedule renderer.
 * Renders dry room calculator, cure timeline, moisture reference, and jar estimates.
 */

import { calcDryRoomVpd, estimateDryTime, calcCureSchedule, checkDryConditions, calcMoistureContent } from '../calculators/dry-cure.js';
import { GRAMS_PER_JAR } from '../config/constants.js';

/**
 * Render the full dry/cure controller tab.
 * @param {{estYield: number}} metrics - Calculated grow metrics
 * @returns {string} HTML string
 */
export function renderDryCure(metrics) {
  return renderDryRoom()
    + renderCureTimeline()
    + renderMoistureRef()
    + renderJarEstimate(metrics);
}

/**
 * Render dry room environment calculator with simulated conditions.
 * @returns {string} HTML string
 */
function renderDryRoom() {
  const simTemp = 19;
  const simRh = 58;
  const vpdResult = calcDryRoomVpd(simTemp, simRh);
  const vpd = typeof vpdResult === 'object' ? vpdResult.vpd : vpdResult;
  const dryTime = estimateDryTime(simTemp, simRh, 'medium');
  const conditions = checkDryConditions(simTemp, simRh);

  const statusColor = conditions.status === 'optimal' ? 'green'
    : conditions.status === 'acceptable' ? 'amber' : 'red';

  return `<div class="sec-head"><span class="sec-num">1</span>`
    + `<span class="sec-title">DRY ROOM ENVIRONMENT</span></div>`
    + `<div class="card"><div class="card-tag">Simulated Conditions</div>`
    + `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px;margin-bottom:12px;">`
    + `<div class="stat-box"><div class="stat-val">${simTemp}°C</div>`
    + `<div class="stat-unit">&nbsp;</div><div class="stat-label">Temperature</div></div>`
    + `<div class="stat-box"><div class="stat-val">${simRh}%</div>`
    + `<div class="stat-unit">&nbsp;</div><div class="stat-label">Humidity</div></div>`
    + `<div class="stat-box"><div class="stat-val">${vpd.toFixed(2)}</div>`
    + `<div class="stat-unit">kPa</div><div class="stat-label">Dry VPD</div></div>`
    + `<div class="stat-box"><div class="stat-val">${dryTime.estimatedDays}d</div>`
    + `<div class="stat-unit">&nbsp;</div><div class="stat-label">Est. Dry Time</div></div>`
    + `<div class="stat-box"><div class="stat-val" style="color:var(--${statusColor});">${conditions.status.toUpperCase()}</div>`
    + `<div class="stat-unit">&nbsp;</div><div class="stat-label">Status</div></div>`
    + `<div class="stat-box"><div class="stat-val">${conditions.fanSpeed}</div>`
    + `<div class="stat-unit">&nbsp;</div><div class="stat-label">Fan Speed</div></div>`
    + `</div>`
    + (conditions.warnings.length > 0
      ? `<div class="callout warn">${conditions.warnings.join('<br>')}</div>` : '')
    + `<div class="callout info"><strong>Target:</strong> 18-21°C, 55-62% RH, complete darkness. `
    + `VPD 0.8-1.2 kPa for even drying.</div></div>`;
}

/**
 * Render cure schedule timeline (weeks 1-8 with burp frequency).
 * @returns {string} HTML string
 */
function renderCureTimeline() {
  const weeks = [1, 2, 3, 4, 6, 8];
  const rows = weeks.map(w => {
    const s = calcCureSchedule(w);
    return `<tr><td class="highlight">Week ${w}</td>`
      + `<td>${s.burpFrequency}</td>`
      + `<td>${s.burpDurationMinutes} min</td>`
      + `<td>${s.targetRh}%</td>`
      + `<td>${s.bovedaPack}</td>`
      + `<td style="font-size:10px;">${s.notes}</td></tr>`;
  }).join('');

  return `<div class="sec-head"><span class="sec-num">2</span>`
    + `<span class="sec-title">CURE SCHEDULE</span></div>`
    + `<div class="card"><div class="card-tag">Burp Timeline</div>`
    + `<div class="tbl-wrap"><table>`
    + `<tr><th>Period</th><th>Burp Frequency</th><th>Duration</th><th>Target RH</th><th>Boveda</th><th>Notes</th></tr>`
    + `${rows}</table></div></div>`;
}

/**
 * Render moisture content reference with weight loss examples.
 * @returns {string} HTML string
 */
function renderMoistureRef() {
  const examples = [
    { wet: 100, dry: 75, stage: 'Still too wet — keep drying' },
    { wet: 100, dry: 88, stage: 'Ready to jar' },
    { wet: 100, dry: 90, stage: 'Ideal cure start' },
    { wet: 100, dry: 95, stage: 'Over-dried — rehydrate with Boveda' }
  ];

  const rows = examples.map(e => {
    const mc = calcMoistureContent(e.wet, e.dry);
    const color = mc >= 10 && mc <= 12 ? 'green'
      : mc > 15 ? 'amber' : '';
    const style = color ? '' : 'style="color:var(--red)"';
    const attr = color ? `class="${color}"` : style;
    return `<tr><td>${e.wet}g</td><td>${e.dry}g</td>`
      + `<td ${attr}>${mc.toFixed(1)}%</td><td>${e.stage}</td></tr>`;
  }).join('');

  return `<div class="sec-head"><span class="sec-num">3</span>`
    + `<span class="sec-title">MOISTURE CONTENT REFERENCE</span></div>`
    + `<div class="card"><div class="card-tag">Weight Loss Guide</div>`
    + `<div class="callout info" style="margin-bottom:10px;">Target moisture: <strong>10-12%</strong> for cure start. `
    + `Weigh before and after drying to calculate moisture loss.</div>`
    + `<div class="tbl-wrap"><table>`
    + `<tr><th>Wet Weight</th><th>Dry Weight</th><th>Moisture %</th><th>Status</th></tr>`
    + `${rows}</table></div></div>`;
}

/**
 * Render jar count and Boveda pack estimates from yield.
 * @param {{estYield: number}} metrics
 * @returns {string} HTML string
 */
function renderJarEstimate(metrics) {
  const jarCount = Math.ceil(metrics.estYield / GRAMS_PER_JAR);

  return `<div class="sec-head"><span class="sec-num">4</span>`
    + `<span class="sec-title">CURE SUPPLIES</span></div>`
    + `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-bottom:16px;">`
    + `<div class="stat-box"><div class="stat-val">${jarCount}</div>`
    + `<div class="stat-unit">&nbsp;</div><div class="stat-label">Mason Jars (1L)</div></div>`
    + `<div class="stat-box"><div class="stat-val">${jarCount}</div>`
    + `<div class="stat-unit">&nbsp;</div><div class="stat-label">Boveda 62% Packs</div></div>`
    + `<div class="stat-box"><div class="stat-val">${metrics.estYield}g</div>`
    + `<div class="stat-unit">&nbsp;</div><div class="stat-label">Estimated Yield</div></div></div>`
    + `<div class="callout info">One Boveda 62% pack per jar. Replace when pack becomes rigid. `
    + `At ${GRAMS_PER_JAR}g per jar, you need ${jarCount} jars for ${metrics.estYield}g yield.</div>`;
}

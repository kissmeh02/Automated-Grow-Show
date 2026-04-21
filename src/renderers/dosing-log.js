/**
 * @module renderers/dosing-log — Dosing event log renderer.
 * Generates a simulated history table of dose events with sensor readings,
 * actions taken, and status indicators.
 */

import { DOSING_PROFILES } from '../config/dosing.js';
import { calcDose, compensateEc, checkAlarms } from '../calculators/dosing.js';

/**
 * @typedef {Object} LogEntry
 * @property {string} timestamp
 * @property {string} stage
 * @property {number} week
 * @property {number} ph
 * @property {number} ec
 * @property {number} tempC
 * @property {number} resLevel - Percentage full
 * @property {string} action - What the system did
 * @property {'ok'|'warn'|'alarm'} status
 */

/**
 * Generate a simulated 24-hour dosing log.
 * Shows realistic event progression for educational reference.
 * @param {number} resVol
 * @param {string} medium
 * @returns {LogEntry[]}
 */
function generateSimLog(resVol, medium) {
  const baseEntries = [
    { hour: '00:00', ph: 6.1, ec: 1.4, tempC: 22, resLevel: 95, action: 'Scheduled dose — Micro 250ml, Gro 250ml, Bloom 100ml', status: 'ok' },
    { hour: '01:15', ph: 5.9, ec: 1.5, tempC: 22, resLevel: 94, action: 'pH stable — no adjustment needed', status: 'ok' },
    { hour: '04:00', ph: 5.7, ec: 1.6, tempC: 23, resLevel: 90, action: 'Scheduled dose — Micro 250ml, Gro 250ml, Bloom 100ml', status: 'ok' },
    { hour: '06:30', ph: 5.5, ec: 1.7, tempC: 23, resLevel: 87, action: 'pH drifting low — added 8ml pH Up', status: 'warn' },
    { hour: '08:00', ph: 5.9, ec: 1.6, tempC: 24, resLevel: 85, action: 'Scheduled dose — Micro 250ml, Gro 250ml, Bloom 100ml', status: 'ok' },
    { hour: '10:00', ph: 6.0, ec: 1.8, tempC: 25, resLevel: 80, action: 'EC rising — top-off 20L plain water', status: 'warn' },
    { hour: '12:00', ph: 6.1, ec: 1.5, tempC: 25, resLevel: 90, action: 'Scheduled dose — Micro 250ml, Gro 250ml, Bloom 100ml', status: 'ok' },
    { hour: '14:30', ph: 6.2, ec: 1.6, tempC: 26, resLevel: 87, action: 'Temp compensation applied (+2°C drift)', status: 'ok' },
    { hour: '16:00', ph: 6.1, ec: 1.5, tempC: 25, resLevel: 84, action: 'Scheduled dose — Micro 250ml, Gro 250ml, Bloom 100ml', status: 'ok' },
    { hour: '18:00', ph: 6.3, ec: 1.7, tempC: 24, resLevel: 80, action: 'pH drifting high — added 5ml pH Down', status: 'warn' },
    { hour: '20:00', ph: 6.0, ec: 1.5, tempC: 23, resLevel: 78, action: 'Scheduled dose — Micro 250ml, Gro 250ml, Bloom 100ml', status: 'ok' },
    { hour: '22:00', ph: 6.1, ec: 1.6, tempC: 22, resLevel: 75, action: 'Nearing top-off threshold — flagged for next cycle', status: 'warn' }
  ];

  return baseEntries.map(e => ({
    timestamp: e.hour,
    stage: 'Late Veg',
    week: 5,
    ph: e.ph,
    ec: e.ec,
    tempC: e.tempC,
    resLevel: e.resLevel,
    action: e.action,
    status: e.status
  }));
}

/**
 * Render the dosing event log panel.
 * @param {number} resVol
 * @param {string} medium
 * @returns {string} HTML string
 */
export function renderDosingLog(resVol, medium) {
  const log = generateSimLog(resVol, medium);

  const rows = log.map(entry => {
    const statusColor = entry.status === 'alarm' ? 'var(--red)'
      : entry.status === 'warn' ? 'var(--amber)' : 'var(--green)';
    const statusDot = `<span style="color:${statusColor};">●</span>`;

    return `<tr>`
      + `<td class="highlight">${entry.timestamp}</td>`
      + `<td>${entry.ph.toFixed(1)}</td>`
      + `<td>${entry.ec.toFixed(1)}</td>`
      + `<td>${entry.tempC}°C</td>`
      + `<td>${entry.resLevel}%</td>`
      + `<td>${entry.action}</td>`
      + `<td>${statusDot}</td></tr>`;
  }).join('');

  const doseCount = log.filter(e => e.action.startsWith('Scheduled dose')).length;
  const warnCount = log.filter(e => e.status === 'warn').length;

  return `<div class="card" style="margin-top:16px;"><div class="card-tag">Dosing Event Log (24h Simulation)</div>`
    + `<div class="callout info" style="margin-bottom:10px;"><strong>Summary:</strong> ${doseCount} scheduled doses, ${warnCount} adjustments, 0 alarms in 24h.</div>`
    + `<div class="tbl-wrap"><table>`
    + `<tr><th>Time</th><th>pH</th><th>EC</th><th>Temp</th><th>Level</th><th>Action</th><th></th></tr>`
    + rows + `</table></div></div>`;
}

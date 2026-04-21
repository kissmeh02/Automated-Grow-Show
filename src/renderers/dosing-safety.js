/**
 * @module renderers/dosing-safety — Lockout chart, safety panel, alarm config.
 */

import { ALARM_THRESHOLDS, PUMP_SPECS, WATER_SOURCES, DOSING_MODES } from '../config/dosing.js';
import { NUTRIENT_LOCKOUT_MAP, calcAvailability } from '../data/nutrient-lockout.js';

/** Render dosing mode + water source selector */
export function renderModeSelector() {
  const modeOptions = Object.entries(DOSING_MODES)
    .map(([, m]) => `<strong>${m.name}:</strong> ${m.notes}`)
    .join('<br>');

  const waterOptions = WATER_SOURCES
    .map(w => `<strong>${w.name}</strong> (EC ${w.baseEc}, pH ${w.basePh}): ${w.notes}`)
    .join('<br>');

  return `<div class="card"><div class="card-tag">Dosing Modes</div>${modeOptions}</div>`
    + `<div class="card" style="margin-top:12px;"><div class="card-tag">Water Source Profiles</div>${waterOptions}`
    + `<div class="callout warn" style="margin-top:10px;"><strong>Important:</strong> Always test your source water EC/pH before first use. Hard water (>300 ppm) should use RO filtration.</div></div>`;
}

/** Render the pH lockout availability chart */
export function renderLockoutChart() {
  const phValues = [4.5, 5.0, 5.5, 5.8, 6.0, 6.2, 6.5, 7.0, 7.5];
  const headerCells = phValues.map(ph => `<th>${ph}</th>`).join('');

  const rows = NUTRIENT_LOCKOUT_MAP.map(entry => {
    const cells = phValues.map(ph => {
      const avail = calcAvailability(entry, ph);
      const pct = Math.round(avail * 100);
      const cls = avail >= 0.8 ? 'green' : avail >= 0.5 ? 'amber' : 'style="color:var(--red)"';
      const attr = cls.startsWith('style') ? cls : `class="${cls}"`;
      return `<td ${attr}>${pct}%</td>`;
    }).join('');
    return `<tr><td class="highlight">${entry.symbol}</td><td>${entry.category}</td>${cells}</tr>`;
  }).join('');

  return `<div class="card" style="margin-top:16px;"><div class="card-tag">Nutrient Availability by pH (Lockout Chart)</div>`
    + `<div class="callout info">Green = full uptake. Amber = reduced. <span style="color:var(--red);">Red = locked out.</span> Adjust pH before adding more nutrients.</div>`
    + `<div class="tbl-wrap" style="margin-top:10px;"><table>`
    + `<tr><th>Element</th><th>Type</th>${headerCells}</tr>`
    + rows + `</table></div></div>`;
}

/** Render safety thresholds and alarm config */
export function renderSafetyPanel() {
  const t = ALARM_THRESHOLDS;
  return `<div class="card" style="margin-top:16px;"><div class="card-tag">Safety Rails &amp; Alarms</div>`
    + `<div class="callout warn"><strong>Auto-lockout:</strong> Pumps halt immediately if any alarm triggers. Manual reset required.</div>`
    + `<div class="tbl-wrap" style="margin-top:10px;"><table>`
    + `<tr><th>Parameter</th><th>Min</th><th>Max</th><th>Action</th></tr>`
    + `<tr><td class="highlight">EC</td><td>${t.ecMin}</td><td>${t.ecMax}</td><td>Lockout + alert</td></tr>`
    + `<tr><td class="highlight">pH</td><td>${t.phMin}</td><td>${t.phMax}</td><td>Lockout + alert</td></tr>`
    + `<tr><td class="highlight">Temperature</td><td>${t.tempMinC}°C</td><td>${t.tempMaxC}°C</td><td>Lockout + alert</td></tr>`
    + `<tr><td class="highlight">Reservoir</td><td>${t.reservoirMinLiters}L</td><td>-</td><td>Lockout + alert</td></tr>`
    + `<tr><td class="highlight">Max Dose/Hour</td><td>-</td><td>${t.maxDosePerHourMl}ml</td><td>Overdose protection</td></tr>`
    + `<tr><td class="highlight">Sensor Timeout</td><td>-</td><td>${t.sensorFaultTimeoutSeconds}s</td><td>Fault lockout</td></tr>`
    + `</table></div>`
    + `<div style="margin-top:12px;"><strong>Calibration Schedule:</strong> pH probe every ${PUMP_SPECS.calibrationIntervalDays} days (2-point: buffer 4.0 + 7.0). EC probe every ${PUMP_SPECS.calibrationIntervalDays} days (1.413 mS/cm standard). Pumps: verify flow monthly.</div>`
    + `</div>`;
}

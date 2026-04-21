/**
 * @module renderers/dosing-dashboard — Live dose simulation and pump schematic.
 */

import {
  calcDose,
  calcPhAdjustment,
  compensateEc,
  calcTopOff,
  checkAlarms,
  validateDose
} from '../calculators/dosing.js';
import { DOSING_PROFILES, PUMP_SPECS, MIXING_ORDER } from '../config/dosing.js';
import { findLockedOutElements } from '../data/nutrient-lockout.js';
import { renderStatBox } from './dosing-shared.js';

/**
 * Render the current week's dose simulation panel.
 * @param {number} resVol - Reservoir volume in liters
 * @param {string} medium - Growing medium key
 * @returns {string} HTML string
 */
export function renderCurrentDose(resVol, medium) {
  const simReadings = { ec: 1.1, ph: 6.4, tempC: 23, reservoirLiters: resVol * 0.8 };
  const compensatedEc = compensateEc(simReadings.ec, simReadings.tempC);
  const topOff = calcTopOff(simReadings.reservoirLiters, resVol);

  const dose = calcDose({ week: 5, reservoirLiters: resVol, medium });
  if (!dose) return '';

  const validation = validateDose(dose);
  const alarms = checkAlarms(simReadings);
  const profile = DOSING_PROFILES.find(p => 5 >= p.weekRange[0] && 5 <= p.weekRange[1]);
  const targetPh = (profile.targetPh.min + profile.targetPh.max) / 2;
  const phAdj = calcPhAdjustment(simReadings.ph, targetPh, resVol);

  const lockedOut = findLockedOutElements(simReadings.ph);
  const lockoutWarning = lockedOut.length > 0
    ? `<div class="callout warn" style="margin-top:8px;"><strong>Lockout Warning:</strong> ${lockedOut.map(e => e.symbol).join(', ')} reduced at pH ${simReadings.ph}. Adjust pH first.</div>`
    : '';

  const statusClass = alarms.lockout ? 'red' : !validation.safe ? 'amber' : 'green';
  const statusText = alarms.lockout ? 'LOCKOUT' : !validation.safe ? 'WARNING' : 'READY';

  const pumpRows = Object.entries(dose.mlPerPump)
    .filter(([, ml]) => ml > 0)
    .map(([pump, ml]) => {
      const seconds = Math.ceil(ml / PUMP_SPECS.flowRateMlPerMin * 60);
      return `<tr><td class="highlight">${pump.charAt(0).toUpperCase() + pump.slice(1)}</td>`
        + `<td>${ml} ml</td><td>${seconds}s</td></tr>`;
    }).join('');

  return `<div class="card" style="margin-top:16px;">`
    + `<div class="card-tag">Dose Response — Week 5 (Late Veg) Simulation</div>`
    + `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin-bottom:16px;">`
    + renderStatBox(simReadings.ec.toFixed(2), 'mS/cm', 'RAW EC')
    + renderStatBox(compensatedEc.toFixed(2), 'mS/cm', 'COMP. EC (25°C)')
    + renderStatBox(simReadings.ph.toFixed(1), '', 'pH')
    + renderStatBox(simReadings.tempC + '°C', '', 'SOLUTION TEMP')
    + renderStatBox(simReadings.reservoirLiters + 'L', '/ ' + resVol + 'L', 'RESERVOIR')
    + renderStatBox(statusText, '', 'STATUS', statusClass)
    + `</div>`
    + `<div class="callout info"><strong>Step 1 — Top Off:</strong> Add <strong>${topOff}L</strong> plain pH water to reach ${resVol}L before dosing.</div>`
    + (phAdj.direction !== 'none'
      ? `<div class="callout info" style="margin-top:8px;"><strong>Step 2 — pH Adjust:</strong> Add <strong>${phAdj.adjustMl}ml pH ${phAdj.direction === 'down' ? 'Down' : 'Up'}</strong> to reach target ${targetPh.toFixed(1)}.</div>`
      : '')
    + lockoutWarning
    + `<div class="tbl-wrap" style="margin-top:12px;"><table>`
    + `<tr><th>Pump Channel</th><th>Volume</th><th>Run Time</th></tr>`
    + pumpRows
    + `<tr style="border-top:2px solid var(--border);"><td class="highlight">TOTAL</td>`
    + `<td>${dose.totalDoseMl} ml</td><td>${dose.pumpTimeSec}s</td></tr>`
    + `</table></div>`
    + (validation.warnings.length > 0
      ? `<div class="callout warn" style="margin-top:8px;">${validation.warnings.map(w => `<div>${w}</div>`).join('')}</div>`
      : '')
    + `</div>`;
}

/** Render the pump/sensor hardware schematic */
export function renderPumpSchematic(plantCount, metrics) {
  const pumpCount = MIXING_ORDER.filter(m => !m.id.startsWith('ph')).length;

  return `<div class="card" style="margin-top:16px;"><div class="card-tag">Hardware Schematic</div>`
    + `<div class="schematic" style="font-size:10px;">`
    + `<span class="w">AUTO-DOSING HARDWARE (${plantCount} plants, ${metrics.resVol}L reservoir)</span>\n\n`
    + `<span class="d">SENSORS                              DOSING PUMPS (peristaltic)\n`
    + `[Atlas pH Probe]  ──── ESPHome ───→  [Pump 1] Flora Micro\n`
    + `[Atlas EC Probe]  ──── ESPHome ───→  [Pump 2] Flora Gro\n`
    + `[DS18B20 Temp]    ──── ESPHome ───→  [Pump 3] Flora Bloom\n`
    + `[Ultrasonic Level]──── ESPHome ───→  [Pump 4] CaliMagic\n`
    + `                                     [Pump 5] Kool Bloom\n`
    + `                                     [Pump 6] pH Down\n`
    + `                                     [Pump 7] pH Up\n`
    + `\n`
    + `CONTROL FLOW\n`
    + `Sensors → ESPHome → Home Assistant → Automation → Pumps\n`
    + `                         ↓\n`
    + `                    InfluxDB → Grafana (monitoring)\n`
    + `                         ↓\n`
    + `                    Alerts (Telegram / Pushover)</span>\n`
    + `\n<span class="a">PUMP SPECS: ${PUMP_SPECS.flowRateMlPerMin}ml/min flow, ${PUMP_SPECS.minDoseMl}ml min dose, `
    + `${PUMP_SPECS.maxDoseMlPerEvent}ml max/event\n`
    + `CHANNELS: ${pumpCount} nutrient + 2 pH = 7 total peristaltic pumps</span>`
    + `</div></div>`;
}

/**
 * @module renderers/dosing-schedule — Full-cycle schedule, mixing order, medium notes.
 */

import { buildFullSchedule } from '../calculators/dosing.js';
import { DOSING_PROFILES, MIXING_ORDER, MEDIUM_MODIFIERS } from '../config/dosing.js';
import { renderStatBox } from './dosing-shared.js';

/** Render the full-cycle dosing schedule table */
export function renderFullScheduleTable(resVol, medium) {
  const schedule = buildFullSchedule(resVol, medium);

  const rows = schedule.map(dose => {
    const profile = DOSING_PROFILES.find(p => p.stage === dose.stage);
    const ecRange = `${profile.targetEc.min}–${profile.targetEc.max}`;
    const phRange = `${profile.targetPh.min}–${profile.targetPh.max}`;
    const interval = profile.dosingIntervalHours > 0 ? `${profile.dosingIntervalHours}h` : '-';

    const ecClass = dose.isFlush ? ' style="color:var(--red)"'
      : profile.targetEc.max >= 1.8 ? ' class="amber"' : ' class="green"';

    return `<tr><td class="highlight">${dose.stage}</td>`
      + `<td>${profile.weekRange[0]}–${profile.weekRange[1]}</td>`
      + `<td${ecClass}>${ecRange}</td><td>${phRange}</td>`
      + `<td>${dose.mlPerPump.micro}</td><td>${dose.mlPerPump.gro}</td>`
      + `<td>${dose.mlPerPump.bloom}</td><td>${dose.mlPerPump.calimagic}</td>`
      + `<td>${dose.mlPerPump.koolbloom}</td>`
      + `<td>${dose.totalDoseMl}</td><td>${interval}</td></tr>`;
  }).join('');

  return `<div class="card" style="margin-top:16px;"><div class="card-tag">Full-Cycle Dosing Schedule (${resVol}L reservoir)</div>`
    + `<div class="tbl-wrap"><table>`
    + `<tr><th>Stage</th><th>Weeks</th><th>EC</th><th>pH</th>`
    + `<th>Micro</th><th>Gro</th><th>Bloom</th><th>CalMag</th><th>KoolB</th>`
    + `<th>Total ml</th><th>Interval</th></tr>`
    + rows + `</table></div></div>`;
}

/** Render mixing order instructions */
export function renderMixingOrder() {
  const steps = MIXING_ORDER.map((step, i) =>
    `<tr><td class="highlight">${i + 1}</td><td>${step.name}</td><td>${step.waitSeconds}s</td></tr>`
  ).join('');

  return `<div class="card" style="margin-top:16px;"><div class="card-tag">Mixing Order (CRITICAL)</div>`
    + `<div class="callout warn"><strong>Always follow this order.</strong> Adding Micro after Gro causes calcium lockout. Pumps fire sequentially with wait times between each.</div>`
    + `<div class="tbl-wrap" style="margin-top:10px;"><table>`
    + `<tr><th>#</th><th>Solution</th><th>Wait After</th></tr>`
    + steps + `</table></div></div>`;
}

/** Render medium-specific dosing notes */
export function renderMediumNotes(medium) {
  const mod = MEDIUM_MODIFIERS[medium] || MEDIUM_MODIFIERS.coco;
  return `<div class="card" style="margin-top:16px;"><div class="card-tag">Medium Modifier — ${medium.toUpperCase()}</div>`
    + `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin-bottom:12px;">`
    + renderStatBox(mod.ecMultiplier + 'x', '', 'EC MULTIPLIER')
    + renderStatBox(mod.calimagicMultiplier + 'x', '', 'CALIMAG MULT')
    + renderStatBox('±' + mod.phTolerance, '', 'pH TOLERANCE')
    + `</div>`
    + `<div class="callout info">${mod.notes}</div></div>`;
}

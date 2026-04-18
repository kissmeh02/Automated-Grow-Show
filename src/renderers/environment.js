/** @module renderers/environment — Environment cards and VPD reference chart */

const ENVIRONMENT_STAGES = [
  { stage: 'Seedling', temp: '24-26 / 22-24', rh: '65-80%', co2: '400ppm', vpd: '0.4-0.8', ppfd: '200-400', ph: '6.0-6.2', ec: '0.4-0.6' },
  { stage: 'Early Veg', temp: '22-26 / 20-24', rh: '55-70%', co2: '400-800ppm', vpd: '0.8-1.0', ppfd: '400-600', ph: '6.0-6.5', ec: '0.8-1.2' },
  { stage: 'Late Veg', temp: '22-26 / 18-22', rh: '50-65%', co2: '800-1200ppm', vpd: '0.9-1.2', ppfd: '600-800', ph: '6.0-6.5', ec: '1.2-1.8' },
  { stage: 'Transition', temp: '20-25 / 18-22', rh: '50-60%', co2: '1000-1400ppm', vpd: '1.0-1.3', ppfd: '800-900', ph: '5.8-6.2', ec: '1.4-2.0' },
  { stage: 'Mid Flower', temp: '20-24 / 17-20', rh: '45-55%', co2: '1200-1500ppm', vpd: '1.1-1.4', ppfd: '900-1000', ph: '5.8-6.2', ec: '1.6-2.2' },
  { stage: 'Late Flower', temp: '18-22 / 16-18', rh: '35-45%', co2: '400ppm', vpd: '1.2-1.6', ppfd: '800-1000', ph: '5.8-6.2', ec: '0.4-0.8' }
];

const VPD_TEMPS = [18, 20, 22, 24, 26, 28, 30];
const VPD_RH_VALUES = [30, 40, 50, 60, 70, 80];

/**
 * Calculate vapour pressure deficit in kPa.
 * @param {number} tempC - Temperature in Celsius
 * @param {number} rhPercent - Relative humidity percentage
 * @returns {number} VPD in kPa
 */
function calculateVpd(tempC, rhPercent) {
  const svp = 0.6108 * Math.exp(17.27 * tempC / (tempC + 237.3));
  return svp * (1 - rhPercent / 100);
}

/**
 * Get the CSS class for a VPD value.
 * @param {number} vpd - VPD in kPa
 * @returns {string} CSS class name
 */
function vpdClass(vpd) {
  if (vpd < 0.4) return 'danger';
  if (vpd < 0.8) return 'good';
  if (vpd < 1.6) return 'optimal';
  if (vpd < 2.0) return 'good';
  return 'danger';
}

/**
 * Render the environment tab with stage cards and VPD reference chart.
 * @returns {string} HTML string
 */
export function renderEnvironment() {
  const cards = ENVIRONMENT_STAGES.map(s =>
    `<div class="env-card"><div class="env-stage">${s.stage}</div>`
    + `<div class="env-param"><span class="env-key">Temp D/N</span><span class="env-val">${s.temp}C</span></div>`
    + `<div class="env-param"><span class="env-key">Humidity</span><span class="env-val">${s.rh}</span></div>`
    + `<div class="env-param"><span class="env-key">CO2</span><span class="env-val">${s.co2}</span></div>`
    + `<div class="env-param"><span class="env-key">VPD</span><span class="env-val">${s.vpd} kPa</span></div>`
    + `<div class="env-param"><span class="env-key">PPFD</span><span class="env-val">${s.ppfd}</span></div>`
    + `<div class="env-param"><span class="env-key">pH</span><span class="env-val">${s.ph}</span></div>`
    + `<div class="env-param"><span class="env-key">EC</span><span class="env-val">${s.ec}</span></div>`
    + `</div>`
  ).join('');

  const vpdHeader = `<tr><th>Temp/RH</th>${VPD_RH_VALUES.map(rh => `<th>${rh}%</th>`).join('')}</tr>`;

  const vpdRows = VPD_TEMPS.map(t => {
    const cells = VPD_RH_VALUES.map(rh => {
      const vpd = calculateVpd(t, rh);
      return `<td class="${vpdClass(vpd)}">${vpd.toFixed(2)}</td>`;
    }).join('');
    return `<tr><td class="highlight">${t}C</td>${cells}</tr>`;
  }).join('');

  return `<div class="env-grid" style="margin-bottom:28px;">${cards}</div>`
    + `<div class="sec-head"><span class="sec-num">&rarr;</span>`
    + `<span class="sec-title" style="font-size:24px;">VPD REFERENCE CHART</span></div>`
    + `<div class="tbl-wrap"><table>${vpdHeader}${vpdRows}</table></div>`;
}

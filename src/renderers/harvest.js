/** @module renderers/harvest — Harvest and cure guide renderer */

import { GRAMS_PER_JAR } from '../config/constants.js';

const CURE_STEPS = [
  { week: 'HARVEST DAY', title: 'Cut, trim, hang branches' },
  { week: 'DRY DAYS 1-14', title: '18-21C, 55-60% RH, dark' },
  { week: 'CURE WEEK 1', title: 'Mason jars 75% full, burp 2x daily' },
  { week: 'CURE WEEKS 2-4', title: 'Burp once daily' },
  { week: 'CURE WEEKS 4-8+', title: 'Burp every 2-3 days. Flavor peaks.' }
];

/**
 * Render the harvest and cure tab.
 * @param {{estYield: number}} metrics - Calculated metrics
 * @returns {string} HTML string
 */
export function renderHarvest(metrics) {
  const jarCount = Math.ceil(metrics.estYield / GRAMS_PER_JAR);

  const trichomeGuide = `<div class="schematic" style="font-size:11px;">`
    + `<span class="d">TRICHOME STATE -> HARVEST DECISION\n\n`
    + `</span><span class="b">CLEAR</span><span class="d">   = Not ready. Wait.\n`
    + `</span><span class="w">CLOUDY</span><span class="d">  = Peak THC. Cerebral, energetic.\n`
    + `</span><span class="a">AMBER</span><span class="d">   = THC->CBN. More sedative.\n\n`
    + `SWEET SPOT: </span><span class="w">70% cloudy + 20-30% amber</span></div>`;

  const timeline = CURE_STEPS.map(step =>
    `<div class="tl-item"><div class="tl-week">${step.week}</div>`
    + `<div class="tl-title">${step.title}</div></div>`
  ).join('');

  return trichomeGuide
    + `<div class="timeline" style="margin-top:24px;">${timeline}</div>`
    + `<div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);margin-top:16px;">`
    + `Jars needed: ~${jarCount} (for ${metrics.estYield}g estimated yield)</div>`;
}

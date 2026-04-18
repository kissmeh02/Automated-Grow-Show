/** @module renderers/bom — Bill of Materials renderer */

import { GRAMS_PER_JAR } from '../config/constants.js';

/**
 * Build a parts-list section with title and item rows.
 * @param {string} title - Section heading
 * @param {Array<[string, string, string, number|string]>} items - Tuples of [name, spec, qty, cost]
 * @returns {string} HTML string
 */
function renderBomSection(title, items) {
  const rows = items.map(([name, spec, qty, cost]) => {
    const formattedCost = typeof cost === 'number' ? cost.toLocaleString() : cost;
    return `<li><span class="pi-name">${name}</span>`
      + `<span class="pi-spec">${spec}</span>`
      + `<span class="pi-qty dyn">${qty} — ~$${formattedCost} CAD</span></li>`;
  }).join('');

  return `<div class="card-tag" style="margin-bottom:10px;margin-top:24px;">${title}</div>`
    + `<ul class="parts-list" style="border:1px solid var(--border);border-radius:var(--radius);padding:0 16px;">`
    + rows + `</ul>`;
}

/**
 * Render the full Bill of Materials for the grow.
 * @param {number} plantCount - Number of plants
 * @param {{tents: number, totalWatts: number, estYield: number, resVol: number, baseCost: number, powerMo: number}} metrics - Calculated metrics
 * @returns {string} HTML string
 */
export function renderBom(plantCount, metrics) {
  const tentCount = metrics.tents;
  const jarCount = Math.ceil(metrics.estYield / GRAMS_PER_JAR);
  const reservoirCount = Math.ceil(metrics.resVol / 100);

  const growSpace = renderBomSection('GROW SPACE', [
    ['Grow Tent', 'Vivosun/AC Infinity', 'x' + tentCount, tentCount * 130],
    ['Inline Fan + Controller', 'AC Infinity CLOUDLINE', 'x' + tentCount, tentCount * 200],
    ['Carbon Filter', 'Matched to fan', 'x' + tentCount, tentCount * 90],
    ['LED Grow Lights', plantCount <= 16 ? 'HLG 650R' : 'HLG 1000R', 'x' + tentCount, tentCount * (plantCount <= 16 ? 650 : 900)],
    ['SCROG Net', '5x5 ft or DIY PVC', 'x' + tentCount, tentCount * 20]
  ]);

  const containers = renderBomSection('CONTAINERS', [
    ['Fabric Pots', '5-gal GeoPot', 'x' + plantCount, plantCount * 4],
    ['AutoPot/Drip System', plantCount <= 20 ? 'AutoPot XL' : 'Drip + Dosatron', 'x1', plantCount <= 20 ? 350 : 200],
    ['Reservoir', Math.min(100, metrics.resVol) + 'L HDPE', 'x' + reservoirCount, reservoirCount * 40]
  ]);

  const climate = renderBomSection('CLIMATE', [
    ['Inkbird IBS-TH2 Pro', 'Temp+RH sensor', 'x' + tentCount * 2, tentCount * 2 * 22],
    ['AC Infinity Controller', 'VPD targeting', 'x' + tentCount, tentCount * 80],
    ['Inkbird IHC-200', 'Humidity outlet', 'x' + tentCount, tentCount * 45],
    ['CO2 Controller', 'Inkbird IRC-500T', 'x' + tentCount, tentCount * 80]
  ]);

  const nutrientKits = Math.ceil(plantCount / 8);
  const cocoLiters = plantCount * 3;
  const nutrients = renderBomSection('NUTRIENTS', [
    ['GH Flora 3-Part', '1L each', 'x' + nutrientKits, nutrientKits * 80],
    ['Bluelab Combo Meter', 'pH+EC+Temp', 'x1', 200],
    ['Coco Coir + Perlite', '70/30 mix', cocoLiters + 'L', Math.ceil(cocoLiters / 50) * 25]
  ]);

  const harvest = renderBomSection('HARVEST', [
    ['Mason Jars 1L', 'Ball brand', 'x' + jarCount, jarCount * 2],
    ['Boveda 62%', 'Cure humidity', 'x' + jarCount, Math.round(jarCount * 1.5)],
    ['Bubble Hash Bags', '5-gal 8-bag set', 'x1', 50],
    ['Digital Microscope', '1000x trichome', 'x1', 35]
  ]);

  const retailCost = Math.round(metrics.baseCost * 1.05);
  const diyCost = Math.round(metrics.baseCost * 0.65);
  const annualYield = Math.round(metrics.estYield * 52 / 10);
  const monthlyCost = metrics.powerMo + 80;

  const totalBudget = `<div style="margin-top:28px;background:var(--bg2);border:1px solid var(--border);border-radius:var(--radius);padding:20px;">`
    + `<div class="card-tag">TOTAL BUDGET</div>`
    + `<div style="font-family:var(--mono);font-size:14px;margin-top:12px;">`
    + `<span style="color:var(--amber)">Retail: ~$${retailCost.toLocaleString()} CAD</span>`
    + ` | <span style="color:var(--green)">DIY: ~$${diyCost.toLocaleString()} CAD</span></div>`
    + `<div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);margin-top:8px;">`
    + `Monthly operating: ~$${monthlyCost}/mo | Annual yield: ~${annualYield.toLocaleString()}g</div></div>`;

  return `<div class="callout info"><strong>Scaled for ${plantCount} plants.</strong> All quantities auto-calculated.</div>`
    + growSpace + containers + climate + nutrients + harvest + totalBudget;
}

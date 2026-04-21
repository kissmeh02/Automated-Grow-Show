/**
 * @module renderers/camera-growth — Growth tracking and trichome analysis renderers.
 * Renders simulated growth data with mini chart and trichome harvest readiness panel.
 */

import { estimateGrowthRate, scoreTrichomeReadiness } from '../calculators/plant-vision.js';

/** Simulated growth measurements (day, height in cm) */
const SIM_MEASUREMENTS = [
  { daySinceStart: 1, heightCm: 5 },
  { daySinceStart: 7, heightCm: 12 },
  { daySinceStart: 14, heightCm: 22 },
  { daySinceStart: 21, heightCm: 34 },
  { daySinceStart: 28, heightCm: 45 },
  { daySinceStart: 35, heightCm: 58 },
  { daySinceStart: 42, heightCm: 70 },
  { daySinceStart: 49, heightCm: 78 },
  { daySinceStart: 56, heightCm: 84 },
  { daySinceStart: 60, heightCm: 88 }
];

/** Simulated trichome reading */
const SIM_CLEAR = 40;
const SIM_CLOUDY = 45;
const SIM_AMBER = 15;

/** Block characters for mini chart, indexed 0-7 by height bucket */
const BLOCKS = ['▁', '▂', '▃', '▄', '▅', '▆', '▇', '█'];

/**
 * Build a text-based mini bar chart from height values.
 * @param {{daySinceStart: number, heightCm: number}[]} measurements
 * @returns {string} single-line chart string
 */
function buildMiniChart(measurements) {
  const maxH = Math.max(...measurements.map(m => m.heightCm));
  return measurements.map(m => {
    const idx = Math.min(7, Math.round((m.heightCm / maxH) * 7));
    return `<span style="color:var(--green)">${BLOCKS[idx]}</span>`;
  }).join('');
}

/**
 * Render simulated growth tracking table, daily rate, stretch alert, and projected height.
 * @returns {string} HTML string
 */
export function renderGrowthTracker() {
  const growth = estimateGrowthRate(SIM_MEASUREMENTS);
  const chart = buildMiniChart(SIM_MEASUREMENTS);

  const dataRows = SIM_MEASUREMENTS.map(m =>
    `<tr><td>${m.daySinceStart}</td><td>${m.heightCm} cm</td></tr>`
  ).join('');

  const stretchAlert = growth.isStretching
    ? `<div class="callout warn">Stretch detected — daily growth exceeds 3 cm/day. Consider supercropping or increasing light intensity.</div>`
    : `<div class="callout info">Growth rate normal — no excessive stretching detected.</div>`;

  return `<div class="sec-head"><span class="sec-num">3</span>`
    + `<span class="sec-title">GROWTH TRACKER</span></div>`
    + `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px;margin-bottom:16px;">`
    + `<div class="stat-box"><div class="stat-val">${growth.dailyGrowthCm}</div>`
    + `<div class="stat-unit">cm/day</div><div class="stat-label">Daily Growth Rate</div></div>`
    + `<div class="stat-box"><div class="stat-val">${growth.projectedHeightCm}</div>`
    + `<div class="stat-unit">cm</div><div class="stat-label">Projected Height (14d)</div></div>`
    + `<div class="stat-box"><div class="stat-val">${growth.daysToCanopyFull === Infinity ? '—' : growth.daysToCanopyFull}</div>`
    + `<div class="stat-unit">days</div><div class="stat-label">Days to Full Canopy</div></div></div>`
    + stretchAlert
    + `<div class="card"><div class="card-tag">Height Mini Chart</div>`
    + `<div style="font-family:var(--mono);font-size:18px;letter-spacing:4px;padding:8px 0;">`
    + `${chart}</div>`
    + `<div style="font-family:var(--mono);font-size:10px;color:var(--text-dim);">`
    + `Day ${SIM_MEASUREMENTS[0].daySinceStart} → ${SIM_MEASUREMENTS[SIM_MEASUREMENTS.length - 1].daySinceStart}</div></div>`
    + `<div class="card"><div class="card-tag">Measurement Log</div>`
    + `<div class="tbl-wrap"><table>`
    + `<tr><th>Day</th><th>Height</th></tr>`
    + `${dataRows}</table></div></div>`;
}

/**
 * Render trichome readiness analysis with simulated reading and harvest recommendation.
 * @returns {string} HTML string
 */
export function renderTrichomeAnalysis() {
  const result = scoreTrichomeReadiness(SIM_CLEAR, SIM_CLOUDY, SIM_AMBER);

  const readinessColor = result.readiness >= 90 ? 'var(--green)'
    : result.readiness >= 70 ? 'var(--amber)'
    : 'var(--text-dim)';

  const trichomeBar = `<div style="display:flex;height:16px;border-radius:3px;overflow:hidden;margin:8px 0;">`
    + `<div style="width:${SIM_CLEAR}%;background:rgba(255,255,255,0.3);" title="Clear ${SIM_CLEAR}%"></div>`
    + `<div style="width:${SIM_CLOUDY}%;background:rgba(255,255,255,0.7);" title="Cloudy ${SIM_CLOUDY}%"></div>`
    + `<div style="width:${SIM_AMBER}%;background:var(--amber);" title="Amber ${SIM_AMBER}%"></div></div>`;

  const referenceGuide = `<div class="schematic" style="font-size:10px;">`
    + `TRICHOME VISUAL REFERENCE\n\n`
    + `CLEAR   ○○○  — Not ready. THC still developing.\n`
    + `CLOUDY  ●●●  — Peak THC. Cerebral, energetic high.\n`
    + `AMBER   ◉◉◉  — THC converting to CBN. Sedative, body high.\n\n`
    + `HARVEST TARGETS:\n`
    + `  Max potency:  70% cloudy + 20% amber + 10% clear\n`
    + `  Balanced:     50% cloudy + 30% amber + 20% clear\n`
    + `  Sedative:     30% cloudy + 50%+ amber</div>`;

  return `<div class="sec-head"><span class="sec-num">4</span>`
    + `<span class="sec-title">TRICHOME ANALYSIS</span></div>`
    + `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;margin-bottom:16px;">`
    + `<div class="stat-box"><div class="stat-val" style="color:${readinessColor}">${result.readiness}%</div>`
    + `<div class="stat-unit">&nbsp;</div><div class="stat-label">Readiness Score</div></div>`
    + `<div class="stat-box"><div class="stat-val">${result.harvestWindow}</div>`
    + `<div class="stat-unit">&nbsp;</div><div class="stat-label">Harvest Window</div></div></div>`
    + `<div class="callout ${result.readiness >= 70 ? 'warn' : 'info'}">${result.recommendation}</div>`
    + `<div class="card"><div class="card-tag">Current Trichome Reading</div>`
    + `<div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);padding:4px 0;">`
    + `Clear: ${SIM_CLEAR}% | Cloudy: ${SIM_CLOUDY}% | Amber: ${SIM_AMBER}%</div>`
    + trichomeBar + `</div>`
    + referenceGuide;
}

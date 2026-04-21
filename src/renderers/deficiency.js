/**
 * @module renderers/deficiency — Deficiency/toxicity guide and symptom checker.
 * Renders symptom diagnosis tool, full reference table, and camera detection guide.
 */

import { SYMPTOMS, diagnoseSymptoms } from '../data/plant-symptoms.js';

/** Category color map */
const CATEGORY_COLORS = {
  deficiency: 'var(--amber)',
  toxicity: 'var(--red)',
  environmental: 'var(--blue)',
  pest: 'var(--red)'
};

/** Category CSS class map */
const CATEGORY_CLASSES = {
  deficiency: 'amber',
  toxicity: '',
  environmental: '',
  pest: ''
};

/** Simulated symptom checker query */
const SIM_QUERY = ['yellowing', 'lower leaves'];

/**
 * Render the full deficiency guide with symptom checker, reference table, and camera guide.
 * @returns {string} HTML string
 */
export function renderDeficiencyGuide() {
  return renderSymptomChecker()
    + renderReferenceTable()
    + renderCameraDetectionGuide();
}

/**
 * Render a simulated symptom checker query and results.
 * @returns {string} HTML string
 */
function renderSymptomChecker() {
  const matches = diagnoseSymptoms(SIM_QUERY);
  const topMatches = matches.slice(0, 5);

  const resultRows = topMatches.map((s, i) => {
    const confidence = Math.round(100 - i * 15);
    const color = CATEGORY_COLORS[s.category] || 'var(--text-dim)';
    return `<tr>`
      + `<td class="highlight">${s.name}</td>`
      + `<td style="color:${color}">${s.category}</td>`
      + `<td>${s.visualSigns[0]}</td>`
      + `<td><span style="color:${confidence > 70 ? 'var(--green)' : 'var(--amber)'}">${confidence}%</span></td>`
      + `</tr>`;
  }).join('');

  return `<div class="sec-head"><span class="sec-num">1</span>`
    + `<span class="sec-title">SYMPTOM CHECKER</span></div>`
    + `<div class="card"><div class="card-tag">Simulated Query</div>`
    + `<div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);padding:8px 0;">`
    + `Input: <span style="color:var(--green)">"${SIM_QUERY.join(', ')}"</span></div>`
    + `<div class="tbl-wrap"><table>`
    + `<tr><th>Match</th><th>Category</th><th>Key Sign</th><th>Confidence</th></tr>`
    + `${resultRows}</table></div></div>`
    + `<div class="callout info">The symptom checker matches visual observations against known deficiency, `
    + `toxicity, and environmental stress patterns. Enter comma-separated symptoms for best results.</div>`;
}

/**
 * Render the full deficiency/toxicity/environmental reference table.
 * @returns {string} HTML string
 */
function renderReferenceTable() {
  const rows = SYMPTOMS.map(s => {
    const color = CATEGORY_COLORS[s.category] || 'var(--text-dim)';
    const categoryClass = CATEGORY_CLASSES[s.category] || '';
    return `<tr>`
      + `<td class="highlight">${s.name}</td>`
      + `<td class="${categoryClass}" style="color:${color}">${s.category}</td>`
      + `<td>${s.visualSigns.slice(0, 2).join('; ')}</td>`
      + `<td>${s.affectedArea}</td>`
      + `<td>${s.fixes[0]}</td>`
      + `</tr>`;
  }).join('');

  return `<div class="sec-head"><span class="sec-num">2</span>`
    + `<span class="sec-title">DEFICIENCY &amp; TOXICITY REFERENCE</span></div>`
    + `<div class="card"><div class="card-tag">Complete Reference</div>`
    + `<div class="tbl-wrap"><table>`
    + `<tr><th>Name</th><th>Category</th><th>Visual Signs</th><th>Affected Area</th><th>Fix</th></tr>`
    + `${rows}</table></div></div>`
    + `<div style="font-family:var(--mono);font-size:10px;color:var(--text-dim);margin:8px 0 16px;">`
    + `<span style="color:var(--amber)">&#9679; Deficiency</span>`
    + `<span style="margin-left:12px;color:var(--red)">&#9679; Toxicity</span>`
    + `<span style="margin-left:12px;color:var(--blue)">&#9679; Environmental</span></div>`;
}

/**
 * Render camera detection guide showing what each issue looks like from camera perspective.
 * @returns {string} HTML string
 */
function renderCameraDetectionGuide() {
  const detectable = SYMPTOMS.filter(s => s.cameraDetectable);

  const rows = detectable.map(s => {
    const color = CATEGORY_COLORS[s.category] || 'var(--text-dim)';
    return `<tr>`
      + `<td class="highlight">${s.name}</td>`
      + `<td style="color:${color}">${s.element}</td>`
      + `<td>${s.cameraDetectable}</td>`
      + `</tr>`;
  }).join('');

  return `<div class="sec-head"><span class="sec-num">3</span>`
    + `<span class="sec-title">CAMERA DETECTION GUIDE</span></div>`
    + `<div class="card"><div class="card-tag">What the Camera Sees</div>`
    + `<div class="tbl-wrap"><table>`
    + `<tr><th>Issue</th><th>Element</th><th>Camera Perspective</th></tr>`
    + `${rows}</table></div></div>`
    + `<div class="callout info">Overhead cameras detect color shifts and coverage changes. `
    + `Side-profile cameras detect drooping, curling, and height anomalies. `
    + `Combine both views for comprehensive health monitoring.</div>`;
}

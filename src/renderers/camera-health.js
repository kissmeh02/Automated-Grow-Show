/**
 * @module renderers/camera-health — Camera setup guide and canopy health dashboard.
 * Renders camera position reference, stream comparisons, ESPHome/Frigate configs,
 * and simulated canopy health analysis.
 */

import { CAMERA_POSITIONS, STREAM_TYPES, HEALTH_COLORS } from '../config/camera.js';
import { analyzeCanopyColor } from '../calculators/plant-vision.js';

/** Simulated canopy color breakdown for demo */
const SIM_GREEN = 85;
const SIM_LIGHT_GREEN = 10;
const SIM_YELLOW = 3;
const SIM_BROWN = 2;

/** Camera-detectable symptom list */
const DETECTABLE_SYMPTOMS = [
  { symptom: 'Yellowing (N deficiency)', camera: 'Canopy Overhead', detection: 'Green % drops below 80%' },
  { symptom: 'Brown spots (Ca deficiency)', camera: 'Canopy Overhead', detection: 'Brown pixel clusters on new growth' },
  { symptom: 'Leaf curl (heat stress)', camera: 'Side Profile', detection: 'Leaf edge curvature change' },
  { symptom: 'Drooping (overwater)', camera: 'Side Profile', detection: 'Canopy height drop without pruning' },
  { symptom: 'Powdery mildew', camera: 'Trichome Closeup', detection: 'White high-saturation patches' },
  { symptom: 'Stretching', camera: 'Side Profile', detection: 'Daily height delta > 3 cm' }
];

/**
 * Render camera position guide, stream comparison, and ESPHome/Frigate config.
 * @returns {string} HTML string
 */
export function renderCameraSetup() {
  const posRows = CAMERA_POSITIONS.map(p =>
    `<tr><td class="highlight">${p.name}</td><td>${p.angle}</td><td>${p.purpose}</td></tr>`
  ).join('');

  const streamKeys = Object.keys(STREAM_TYPES);
  const streamRows = streamKeys.map(key => {
    const s = STREAM_TYPES[key];
    return `<tr><td class="highlight">${s.name}</td><td>${s.port}</td><td>${s.path}</td><td>${s.notes}</td></tr>`;
  }).join('');

  const esphomeYaml = `esp32_camera:
  name: grow_cam
  external_clock:
    pin: GPIO0
    frequency: 20MHz
  i2c_pins:
    sda: GPIO26
    scl: GPIO27
  data_pins: [GPIO5,GPIO18,GPIO19,GPIO21,GPIO36,GPIO39,GPIO34,GPIO35]
  vsync_pin: GPIO25
  href_pin: GPIO23
  pixel_clock_pin: GPIO22
  resolution: 1024x768
  jpeg_quality: 12
  vertical_flip: false
  horizontal_mirror: false`;

  const frigateYaml = `cameras:
  grow_tent:
    ffmpeg:
      inputs:
        - path: rtsp://grow-cam.local:8554/stream
          roles:
            - detect
            - record
    detect:
      width: 1920
      height: 1080
      fps: 5
    record:
      enabled: true
      retain:
        days: 30
    snapshots:
      enabled: true
      retain:
        default: 60`;

  return `<div class="sec-head"><span class="sec-num">1</span>`
    + `<span class="sec-title">CAMERA SETUP GUIDE</span></div>`
    + `<div class="card"><div class="card-tag">Camera Positions</div>`
    + `<div class="tbl-wrap"><table>`
    + `<tr><th>Position</th><th>Angle</th><th>Purpose</th></tr>`
    + `${posRows}</table></div></div>`
    + `<div class="card"><div class="card-tag">Stream Types</div>`
    + `<div class="tbl-wrap"><table>`
    + `<tr><th>Type</th><th>Port</th><th>Path</th><th>Notes</th></tr>`
    + `${streamRows}</table></div></div>`
    + `<div class="card"><div class="card-tag">ESPHome Camera YAML</div>`
    + `<div class="schematic" style="font-size:10px;">${esphomeYaml}</div></div>`
    + `<div class="card"><div class="card-tag">Frigate NVR Integration</div>`
    + `<div class="schematic" style="font-size:10px;">${frigateYaml}</div></div>`;
}

/**
 * Render simulated canopy health dashboard with color analysis, score, issues, and symptoms.
 * @returns {string} HTML string
 */
export function renderHealthDashboard() {
  const result = analyzeCanopyColor(SIM_GREEN, SIM_YELLOW, SIM_BROWN, 0);

  const scoreColor = result.status === 'healthy' ? 'var(--green)'
    : result.status === 'warning' ? 'var(--amber)' : 'var(--red)';

  const colorBreakdown = [
    { label: 'Healthy Green', pct: SIM_GREEN, color: 'var(--green)' },
    { label: 'Light Green', pct: SIM_LIGHT_GREEN, color: '#8bc34a' },
    { label: 'Yellow', pct: SIM_YELLOW, color: 'var(--amber)' },
    { label: 'Brown', pct: SIM_BROWN, color: 'var(--red)' }
  ];

  const colorBars = colorBreakdown.map(c =>
    `<div style="display:flex;align-items:center;gap:8px;margin:4px 0;">`
    + `<div style="width:${Math.max(c.pct, 2)}%;height:12px;background:${c.color};border-radius:2px;min-width:4px;"></div>`
    + `<span style="font-family:var(--mono);font-size:11px;color:var(--text-dim);">${c.label}: ${c.pct}%</span></div>`
  ).join('');

  const issuesList = result.issues.length > 0
    ? result.issues.map(i => `<div class="callout warn">${i}</div>`).join('')
    : `<div class="callout info">No issues detected — canopy looks healthy</div>`;

  const symptomRows = DETECTABLE_SYMPTOMS.map(s =>
    `<tr><td>${s.symptom}</td><td>${s.camera}</td><td>${s.detection}</td></tr>`
  ).join('');

  return `<div class="sec-head"><span class="sec-num">2</span>`
    + `<span class="sec-title">CANOPY HEALTH DASHBOARD</span></div>`
    + `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;margin-bottom:16px;">`
    + `<div class="stat-box"><div class="stat-val" style="color:${scoreColor}">${result.healthScore}</div>`
    + `<div class="stat-unit">/ 100</div><div class="stat-label">Health Score</div></div>`
    + `<div class="stat-box"><div class="stat-val" style="color:${scoreColor}">${result.status.toUpperCase()}</div>`
    + `<div class="stat-unit">&nbsp;</div><div class="stat-label">Status</div></div></div>`
    + `<div class="card"><div class="card-tag">Canopy Color Breakdown</div>`
    + `<div style="padding:8px 0;">${colorBars}</div></div>`
    + issuesList
    + `<div class="card"><div class="card-tag">Camera-Detectable Symptoms</div>`
    + `<div class="tbl-wrap"><table>`
    + `<tr><th>Symptom</th><th>Camera</th><th>Detection Method</th></tr>`
    + `${symptomRows}</table></div></div>`;
}

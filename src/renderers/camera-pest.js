/**
 * @module renderers/camera-pest — Pest/disease reference and timelapse configuration.
 * Renders pest detection guide from config data and timelapse storage/config panel.
 */

import { PEST_SIGNATURES, TIMELAPSE_CONFIG } from '../config/camera.js';

/** Severity color map based on pest type */
const SEVERITY_MAP = {
  'Spider Mites': 'var(--red)',
  'Fungus Gnats': 'var(--amber)',
  'Thrips': 'var(--amber)',
  'Aphids': 'var(--amber)',
  'Whiteflies': 'var(--amber)',
  'Powdery Mildew': 'var(--red)',
  'Bud Rot (Botrytis)': 'var(--red)'
};

/** Average frame size in KB for storage estimate */
const AVG_FRAME_KB = 200;

/**
 * Render the full pest and disease reference table from PEST_SIGNATURES.
 * @returns {string} HTML string
 */
export function renderPestGuide() {
  const rows = PEST_SIGNATURES.map(p => {
    const color = SEVERITY_MAP[p.name] || 'var(--text-dim)';
    return `<tr>`
      + `<td class="highlight" style="color:${color}">${p.name}</td>`
      + `<td>${p.visual}</td>`
      + `<td>${p.earlySign}</td>`
      + `<td>${p.action}</td>`
      + `</tr>`;
  }).join('');

  const severityLegend = `<div style="font-family:var(--mono);font-size:10px;margin-bottom:12px;">`
    + `<span style="color:var(--red)">&#9679; High severity</span>`
    + `<span style="margin-left:16px;color:var(--amber)">&#9679; Medium severity</span></div>`;

  return `<div class="sec-head"><span class="sec-num">5</span>`
    + `<span class="sec-title">PEST &amp; DISEASE GUIDE</span></div>`
    + severityLegend
    + `<div class="card"><div class="card-tag">Detection Reference</div>`
    + `<div class="tbl-wrap"><table>`
    + `<tr><th>Name</th><th>Visual Signs</th><th>Early Detection</th><th>Recommended Action</th></tr>`
    + `${rows}</table></div></div>`
    + `<div class="callout info">Tip: Daily overhead snapshots make it easier to spot changes. `
    + `Compare today&#39;s frame against 3 days ago for early pest detection.</div>`;
}

/**
 * Render timelapse configuration panel with capture settings, storage estimates, and ESPHome YAML.
 * @returns {string} HTML string
 */
export function renderTimelapsePanel() {
  const framesPerDay = Math.floor(1440 / TIMELAPSE_CONFIG.captureIntervalMinutes);
  const totalFrames = framesPerDay * TIMELAPSE_CONFIG.retentionDays;
  const storageMB = Math.round((totalFrames * AVG_FRAME_KB) / 1024);
  const storageGB = (storageMB / 1024).toFixed(1);
  const videoLengthSec = (totalFrames / TIMELAPSE_CONFIG.frameRate).toFixed(0);
  const videoLengthMin = (videoLengthSec / 60).toFixed(1);

  const esphomeTimelapse = `interval:
  - interval: ${TIMELAPSE_CONFIG.captureIntervalMinutes}min
    then:
      - camera.snapshot:
          id: grow_cam
      - homeassistant.event:
          event: esphome.timelapse_frame
          data:
            camera: grow_cam
            timestamp: !lambda 'return id(sntp_time).now().timestamp;'

# Optional: auto-generate timelapse video
script:
  - id: generate_timelapse
    then:
      - lambda: |-
          // ffmpeg -framerate ${TIMELAPSE_CONFIG.frameRate} -i frame_%04d.jpg
          // -c:v libx264 -pix_fmt yuv420p timelapse.mp4`;

  return `<div class="sec-head"><span class="sec-num">6</span>`
    + `<span class="sec-title">TIMELAPSE CONFIGURATION</span></div>`
    + `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px;margin-bottom:16px;">`
    + `<div class="stat-box"><div class="stat-val">${TIMELAPSE_CONFIG.captureIntervalMinutes}</div>`
    + `<div class="stat-unit">min</div><div class="stat-label">Capture Interval</div></div>`
    + `<div class="stat-box"><div class="stat-val">${framesPerDay}</div>`
    + `<div class="stat-unit">frames/day</div><div class="stat-label">Daily Frames</div></div>`
    + `<div class="stat-box"><div class="stat-val">${TIMELAPSE_CONFIG.retentionDays}</div>`
    + `<div class="stat-unit">days</div><div class="stat-label">Retention</div></div>`
    + `<div class="stat-box"><div class="stat-val">${storageGB}</div>`
    + `<div class="stat-unit">GB</div><div class="stat-label">Est. Storage</div></div></div>`
    + `<div class="card"><div class="card-tag">Storage Estimate</div>`
    + `<div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);line-height:2;">`
    + `<div>${framesPerDay} frames/day x ${TIMELAPSE_CONFIG.retentionDays} days = <span style="color:var(--green)">${totalFrames.toLocaleString()} frames</span></div>`
    + `<div>${totalFrames.toLocaleString()} frames x ${AVG_FRAME_KB} KB = <span style="color:var(--amber)">${storageGB} GB</span></div>`
    + `<div>Resolution: ${TIMELAPSE_CONFIG.resolution.width}x${TIMELAPSE_CONFIG.resolution.height}</div>`
    + `<div>Playback @ ${TIMELAPSE_CONFIG.frameRate} fps = <span style="color:var(--green)">${videoLengthMin} min</span> video for full grow</div>`
    + `</div></div>`
    + `<div class="card"><div class="card-tag">ESPHome Timelapse YAML</div>`
    + `<div class="schematic" style="font-size:10px;">${esphomeTimelapse}</div></div>`;
}

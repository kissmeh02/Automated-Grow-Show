/**
 * @module renderers/automation-brain — Automation brain architecture and setup guide.
 * Shows the full system architecture, file inventory, and deployment instructions.
 */

import { getState } from '../app.js';
import { calcMetrics } from '../calculators/metrics.js';

/**
 * Render the automation brain overview.
 * @param {number} plantCount
 * @param {{tents: number, resVol: number}} metrics
 * @returns {string} HTML string
 */
export function renderAutomationBrain(plantCount, metrics) {
  return renderArchitectureDiagram(plantCount, metrics)
    + renderFileInventory()
    + renderDeploymentGuide()
    + renderMonitoringDashboard(metrics);
}

/** Render the system architecture schematic */
function renderArchitectureDiagram(plantCount, metrics) {
  return `<div class="card" style="margin-top:16px;"><div class="card-tag">System Architecture</div>`
    + `<div class="schematic" style="font-size:10px;">`
    + `<span class="w">GROW OS AUTOMATION BRAIN (${plantCount} plants, ${metrics.resVol}L)</span>\n\n`
    + `<span class="d">┌─────────────────── SENSORS ───────────────────┐\n`
    + `│  [Atlas pH]  [Atlas EC]  [DS18B20]  [Ultrasonic] │\n`
    + `│  [BME280 T/H]  [MH-Z19B CO2]  [BH1750 Light]   │\n`
    + `│  [ESP32-CAM x${metrics.tents}]  [Inkbird IBS-TH2 x${metrics.tents * 2}]         │\n`
    + `└────────────────────┬──────────────────────────────┘\n`
    + `                     ↓  ESPHome → WiFi\n`
    + `┌─────────────── HOME ASSISTANT ────────────────────┐\n`
    + `│                                                    │\n`
    + `│  </span><span class="w">DECISION ENGINE</span><span class="d">                                  │\n`
    + `│  ┌──────────┐ ┌──────────┐ ┌──────────────────┐  │\n`
    + `│  │ Stage    │ │ Alarm    │ │ Dose Sequence    │  │\n`
    + `│  │ Manager  │→│ System   │→│ (mixing order)   │  │\n`
    + `│  └──────────┘ └──────────┘ └──────────────────┘  │\n`
    + `│  ┌──────────┐ ┌──────────┐ ┌──────────────────┐  │\n`
    + `│  │ VPD Fan  │ │ CO2      │ │ Light Schedule   │  │\n`
    + `│  │ Control  │ │ Control  │ │ (veg/flower)     │  │\n`
    + `│  └──────────┘ └──────────┘ └──────────────────┘  │\n`
    + `│                                                    │\n`
    + `└────────────────────┬──────────────────────────────┘\n`
    + `                     ↓\n`
    + `┌─────────── ACTUATORS + OUTPUTS ──────────────────┐\n`
    + `│  [7 Peristaltic Pumps]  [Exhaust Fan]  [Lights]  │\n`
    + `│  [Humidifier]  [CO2 Solenoid]  [Fill Valve]      │\n`
    + `│  [InfluxDB → Grafana]  [Pushover Alerts]         │\n`
    + `└──────────────────────────────────────────────────┘</span>`
    + `</div></div>`;
}

/** Render the automation file inventory */
function renderFileInventory() {
  const files = [
    ['ESPHome', 'dosing-controller.yaml', 'ESP32 + 7 pumps + 4 sensors'],
    ['ESPHome', 'grow-camera.yaml', 'ESP32-CAM + MJPEG + timelapse'],
    ['ESPHome', 'environment-sensor.yaml', 'BME280 + CO2 + light + VPD'],
    ['HA Package', 'grow_dosing.yaml', 'Dose automation + input controls'],
    ['HA Package', 'grow_environment.yaml', 'VPD fan + CO2 + humidity + lights'],
    ['HA Package', 'grow_alerts.yaml', 'Multi-tier alerts + reminders'],
    ['HA Package', 'grow_camera.yaml', 'Frigate + snapshots + timelapse'],
    ['HA Package', 'grow_scheduling.yaml', 'Stage manager + transitions'],
    ['HA Script', 'dose_sequence.yaml', 'Core brain — sensor → decision → pumps'],
    ['HA Script', 'ph_adjust.yaml', 'pH correction with retry loop'],
    ['HA Script', 'emergency_stop.yaml', 'Kill all pumps + lockout'],
    ['HA Script', 'reservoir_change.yaml', 'Weekly change routine'],
    ['HA Dashboard', 'grow-dashboard.yaml', 'Lovelace monitoring dashboard']
  ];

  const rows = files.map(([type, file, desc]) => {
    const typeColor = type === 'ESPHome' ? 'green' : type.includes('Script') ? 'amber' : 'blue';
    return `<tr><td class="${typeColor}">${type}</td><td class="highlight">${file}</td><td>${desc}</td></tr>`;
  }).join('');

  return `<div class="card" style="margin-top:16px;"><div class="card-tag">Automation Files (automation/ directory)</div>`
    + `<div class="tbl-wrap"><table>`
    + `<tr><th>Type</th><th>File</th><th>Purpose</th></tr>`
    + rows + `</table></div></div>`;
}

/** Render deployment guide */
function renderDeploymentGuide() {
  return `<div class="card" style="margin-top:16px;"><div class="card-tag">Deployment Guide</div>`
    + `<div class="callout info" style="margin-bottom:10px;"><strong>All configs are in the automation/ directory.</strong> Copy to your HA instance.</div>`
    + `<div class="schematic" style="font-size:10px;">`
    + `<span class="w">STEP 1: ESPHome Devices</span>\n`
    + `<span class="d">  Copy automation/esphome/*.yaml to your ESPHome dashboard\n`
    + `  Flash each ESP32 device\n`
    + `  Verify sensors appear in HA\n\n</span>`
    + `<span class="w">STEP 2: HA Packages</span>\n`
    + `<span class="d">  Copy automation/homeassistant/packages/ to config/packages/\n`
    + `  Add to configuration.yaml:\n`
    + `    homeassistant:\n`
    + `      packages: !include_dir_named packages/\n`
    + `  Restart Home Assistant\n\n</span>`
    + `<span class="w">STEP 3: Scripts</span>\n`
    + `<span class="d">  Copy automation/homeassistant/scripts/ to config/scripts/\n`
    + `  Or merge into existing scripts.yaml\n\n</span>`
    + `<span class="w">STEP 4: Dashboard</span>\n`
    + `<span class="d">  Import automation/homeassistant/dashboard/grow-dashboard.yaml\n`
    + `  Via HA → Settings → Dashboards → Add → Import\n\n</span>`
    + `<span class="w">STEP 5: Configure</span>\n`
    + `<span class="d">  Set grow_start_date to your actual start date\n`
    + `  Set grow_reservoir_liters to your reservoir size\n`
    + `  Select your medium and water source\n`
    + `  Enable dosing when ready</span>`
    + `</div></div>`;
}

/** Render the live monitoring dashboard preview */
function renderMonitoringDashboard(metrics) {
  return `<div class="card" style="margin-top:16px;"><div class="card-tag">Monitoring Dashboard Preview</div>`
    + `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin-bottom:16px;">`
    + renderGauge('pH', '6.1', '5.8-6.2', 'green')
    + renderGauge('EC', '1.5', '1.2-1.8', 'green')
    + renderGauge('Temp', '23°C', '20-26°C', 'green')
    + renderGauge('RH', '55%', '50-65%', 'green')
    + renderGauge('CO2', '1100', '800-1400', 'amber')
    + renderGauge('VPD', '1.1', '0.8-1.4', 'green')
    + renderGauge('Level', metrics.resVol * 0.8 + 'L', metrics.resVol + 'L', 'amber')
    + renderGauge('Week', '5', '1-16', 'blue')
    + `</div>`
    + `<div class="callout info"><strong>Live values</strong> update every 30 seconds via ESPHome WebSocket. `
    + `Connect your devices to see real readings.</div></div>`;
}

/** Render a gauge-style stat box */
function renderGauge(label, value, range, color) {
  return `<div class="stat-box">`
    + `<div class="stat-val" style="color:var(--${color});">${value}</div>`
    + `<div class="stat-unit">${range}</div>`
    + `<div class="stat-label">${label}</div></div>`;
}

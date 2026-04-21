/**
 * @module renderers/dosing-sensor — WebSocket sensor connection panel.
 * Renders connection UI and instructions for real-time ESPHome integration.
 */

import { buildWsUrl } from '../services/sensor-websocket.js';

/**
 * Render the real-time sensor connection panel.
 * Provides setup instructions and connection status UI.
 * @returns {string} HTML string
 */
export function renderSensorPanel() {
  const defaultUrl = buildWsUrl('growbox.local');

  return `<div class="card" style="margin-top:16px;"><div class="card-tag">Real-Time Sensor Connection</div>`
    + `<div class="callout info" style="margin-bottom:12px;">`
    + `<strong>Live Mode:</strong> Connect to your ESPHome device for real-time pH/EC/temp/level readings. `
    + `The dashboard will update automatically as sensor values change.</div>`

    + `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-bottom:16px;">`
    + renderConnectionBox('ENDPOINT', defaultUrl, 'WebSocket URL')
    + renderConnectionBox('STATUS', 'DISCONNECTED', 'Connection State', 'red')
    + renderConnectionBox('LATENCY', '-', 'Last Update')
    + renderConnectionBox('READINGS', '0', 'Total Received')
    + `</div>`

    + `<div class="schematic" style="font-size:10px;">`
    + `<span class="w">SETUP INSTRUCTIONS</span>\n\n`
    + `<span class="d">1. Flash ESPHome config (see ESPHome tab above) to your ESP32\n`
    + `2. Ensure device is on same network as this browser\n`
    + `3. ESPHome exposes WebSocket on port 6052 by default\n`
    + `4. Connection URL format: ws://[device-hostname]:6052\n\n`
    + `SUPPORTED SENSORS\n`
    + `  sensor.reservoir_ph          → pH Probe (Atlas Scientific)\n`
    + `  sensor.reservoir_ec          → EC Probe (Atlas Scientific)\n`
    + `  sensor.reservoir_temperature → DS18B20 Temp Sensor\n`
    + `  sensor.reservoir_level       → Ultrasonic Level Sensor\n\n`
    + `RECONNECTION\n`
    + `  Auto-reconnect with exponential backoff (5s → 30s max)\n`
    + `  Readings cached locally — dashboard persists through disconnects</span>`
    + `</div>`

    + `<div class="callout warn" style="margin-top:12px;">`
    + `<strong>Note:</strong> Live sensor mode requires HTTPS or localhost due to browser WebSocket security. `
    + `For remote access, use a reverse proxy with TLS.</div>`
    + `</div>`;
}

/** Render a connection info box */
function renderConnectionBox(label, value, sublabel, colorClass) {
  const color = colorClass ? `color:var(--${colorClass})` : 'color:var(--green)';
  return `<div class="stat-box">`
    + `<div class="stat-val" style="${color};font-size:14px;">${value}</div>`
    + `<div class="stat-label">${label}</div>`
    + `<div class="stat-unit">${sublabel}</div></div>`;
}

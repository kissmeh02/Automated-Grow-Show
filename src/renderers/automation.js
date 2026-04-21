/** @module renderers/automation — Automation architecture + brain overview */

import { renderAutomationBrain } from './automation-brain.js';

/**
 * Render the automation tab with hardware schematic + brain overview.
 * @param {number} plantCount - Number of plants
 * @param {{tents: number, resVol: number}} metrics - Calculated metrics
 * @returns {string} HTML string
 */
export function renderAutomation(plantCount, metrics) {
  return renderHardwareSchematic(plantCount, metrics)
    + renderAutomationBrain(plantCount, metrics);
}

/** Render the hardware overview schematic */
function renderHardwareSchematic(plantCount, metrics) {
  return `<div class="schematic" style="font-size:10px;">`
    + `<span class="w">GROW OS HARDWARE OVERVIEW (${plantCount} plants)</span>\n`
    + `<span class="d">SENSORS (per tent x${metrics.tents})         CONTROLLERS\n`
    + `[Inkbird IBS-TH2 Pro] ---------> [AC Infinity Controller 69 Pro]\n`
    + `[MH-Z19B CO2 Sensor]  ---------> [Inkbird IHC-200 Outlet]\n`
    + `[Atlas pH/EC Probe]   ---------> [Inkbird ITC-308]\n`
    + `[Float Sensor]        ---------> [Inkbird IRC-500T CO2]\n`
    + `[Wyze/Reolink Camera] ---------> [Frigate NVR -> HA]\n`
    + `\n`
    + `HOME ASSISTANT INTEGRATIONS       ALERT RULES\n`
    + `- inkbird (HACS)                  Temp > 30C or < 17C\n`
    + `- ac_infinity (HACS)              RH > 70% or < 30%\n`
    + `- kasa (native)                   CO2 > 1600ppm\n`
    + `- esphome (CO2 + custom)          pH drift > 0.4\n`
    + `- frigate NVR (HACS)              Reservoir LOW\n`
    + `- influxdb -> grafana             Light schedule fail</span></div>`;
}

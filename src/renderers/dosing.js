/**
 * @module renderers/dosing — Auto-dosing dashboard orchestrator.
 * Composes sub-renderers for the full dosing tab.
 */

import { getState } from '../app.js';
import { renderModeSelector, renderLockoutChart, renderSafetyPanel } from './dosing-safety.js';
import { renderCurrentDose, renderPumpSchematic } from './dosing-dashboard.js';
import { renderFullScheduleTable, renderMixingOrder, renderMediumNotes } from './dosing-schedule.js';
import { renderHomeAssistantConfig } from './dosing-ha.js';
import { renderDosingLog } from './dosing-log.js';
import { renderMultiReservoir } from './dosing-multi-res.js';
import { renderStockSolution } from './dosing-stock.js';
import { renderSensorPanel } from './dosing-sensor.js';

/**
 * Render the full auto-dosing dashboard.
 * @param {number} plantCount
 * @param {{resVol: number}} metrics
 * @returns {string} HTML string
 */
export function renderDosing(plantCount, metrics) {
  const state = getState();
  const { medium, style } = state;

  return renderModeSelector()
    + renderMultiReservoir(style, metrics.resVol, medium)
    + renderCurrentDose(metrics.resVol, medium)
    + renderPumpSchematic(plantCount, metrics)
    + renderFullScheduleTable(metrics.resVol, medium)
    + renderStockSolution(metrics.resVol, medium)
    + renderMixingOrder()
    + renderMediumNotes(medium)
    + renderLockoutChart()
    + renderDosingLog(metrics.resVol, medium)
    + renderSafetyPanel()
    + renderSensorPanel()
    + renderHomeAssistantConfig();
}

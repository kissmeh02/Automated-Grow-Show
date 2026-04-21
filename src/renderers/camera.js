/**
 * @module renderers/camera — Camera monitoring dashboard orchestrator.
 * Composes sub-renderers for the full camera/vision tab.
 */

import { getState } from '../app.js';
import { renderCameraSetup, renderHealthDashboard } from './camera-health.js';
import { renderGrowthTracker, renderTrichomeAnalysis } from './camera-growth.js';
import { renderPestGuide, renderTimelapsePanel } from './camera-pest.js';

/**
 * Render the full camera monitoring dashboard.
 * @param {number} plantCount - Number of plants
 * @param {import('../calculators/metrics.js').GrowMetrics} metrics - Calculated metrics
 * @returns {string} HTML string
 */
export function renderCamera(plantCount, metrics) {
  const { medium, style } = getState();

  return renderCameraSetup()
    + renderHealthDashboard()
    + renderGrowthTracker()
    + renderTrichomeAnalysis()
    + renderPestGuide()
    + renderTimelapsePanel();
}

/**
 * @module renderers/dosing-shared — Shared utilities for dosing sub-renderers.
 */

/**
 * Render a stat box widget.
 * @param {string} value
 * @param {string} unit
 * @param {string} label
 * @param {string} [colorClass]
 * @returns {string}
 */
export function renderStatBox(value, unit, label, colorClass) {
  const colorStyle = colorClass ? ` style="color:var(--${colorClass});"` : '';
  return `<div class="stat-box">`
    + `<div class="stat-val"${colorStyle}>${value}</div>`
    + `<div class="stat-unit">${unit}</div>`
    + `<div class="stat-label">${label}</div></div>`;
}

/**
 * Escape HTML special characters.
 * @param {string} str
 * @returns {string}
 */
export function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

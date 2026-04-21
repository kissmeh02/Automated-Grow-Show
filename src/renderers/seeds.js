/**
 * @module renderers/seeds — Seed database UI with filtering, search, and selection.
 * Manages its own filter state (currentFilter, currentSearch) since these are UI-local.
 */

import { SEEDS } from '../data/seeds.js';
import { getState } from '../app.js';
import { renderStrainMixer } from './strain-mixer.js';

const TYPE_BADGES = {
  indica: 'badge-indica',
  sativa: 'badge-sativa',
  hybrid: 'badge-hybrid',
  auto: 'badge-auto'
};

const TYPE_LABELS = {
  indica: 'INDICA',
  sativa: 'SATIVA',
  hybrid: 'HYBRID',
  auto: 'AUTOFLOWER'
};

const MAX_THC_PERCENT = 35;
const HIGH_THC_THRESHOLD = 25;
const MID_THC_THRESHOLD = 20;

let currentFilter = 'all';
let currentSearch = '';

/**
 * Check if a seed matches the current search query.
 * @param {import('../data/seeds.js').SeedStrain} seed
 * @returns {boolean}
 */
function matchesSearch(seed) {
  if (!currentSearch) return true;
  const query = currentSearch;
  return seed.name.toLowerCase().includes(query)
    || seed.flavors.toLowerCase().includes(query)
    || seed.effects.toLowerCase().includes(query)
    || seed.notes.toLowerCase().includes(query);
}

/**
 * Check if a seed matches the current type filter.
 * @param {import('../data/seeds.js').SeedStrain} seed
 * @returns {boolean}
 */
function matchesFilter(seed) {
  if (currentFilter === 'all') return true;
  if (currentFilter === 'beginner') return seed.tags.includes('beginner');
  if (currentFilter === 'highyield') return seed.tags.includes('highyield');
  if (currentFilter === 'fast') return seed.tags.includes('fast');
  if (currentFilter === 'medical') return seed.tags.includes('medical');
  return seed.type === currentFilter;
}

/**
 * Build HTML for a single seed card.
 * @param {import('../data/seeds.js').SeedStrain} seed
 * @param {boolean} isSelected
 * @returns {string}
 */
function buildSeedCard(seed, isSelected) {
  const thcNum = parseFloat(seed.thc.replace(/[^0-9.-]/g, ''));
  const thcPercent = Math.min(thcNum / MAX_THC_PERCENT * 100, 100);
  const barColor = thcNum > HIGH_THC_THRESHOLD ? 'var(--red)'
    : thcNum > MID_THC_THRESHOLD ? 'var(--amber)' : 'var(--green)';

  const badge = TYPE_BADGES[seed.type] || 'badge-hybrid';
  const label = TYPE_LABELS[seed.type] || 'HYBRID';
  const beginnerTag = seed.tags.includes('beginner')
    ? '<span class="seed-type-badge" style="background:rgba(0,255,135,0.08);color:var(--green);border:1px solid rgba(0,255,135,0.2);margin-left:4px;">BEGINNER</span>' : '';
  const yieldTag = seed.tags.includes('highyield')
    ? '<span class="seed-type-badge" style="background:rgba(255,179,71,0.08);color:var(--amber);border:1px solid rgba(255,179,71,0.2);margin-left:4px;">HIGH YIELD</span>' : '';
  const checkmark = isSelected
    ? '<div style="position:absolute;top:12px;right:12px;color:var(--green);font-size:16px;">&#10003;</div>' : '';

  return `<div class="seed-card ${seed.type} ${isSelected ? 'selected' : ''}" onclick="toggleSeed('${seed.name}')">
    <div><span class="seed-type-badge ${badge}">${label}</span>${beginnerTag}${yieldTag}</div>
    <div class="seed-name">${seed.name}</div>
    <div style="font-size:11px;color:var(--text-dim);">${seed.flavors}</div>
    <div style="margin-top:6px;">
      <div style="font-family:var(--mono);font-size:9px;color:var(--text-dim);">THC: <span style="color:var(--green)">${seed.thc}</span></div>
      <div class="seed-bar"><div class="seed-bar-fill" style="width:${thcPercent}%;background:${barColor}"></div></div>
    </div>
    <div class="seed-meta">
      <div class="seed-meta-item"><div class="seed-meta-label">FLOWER</div><div class="seed-meta-val">${seed.flower}</div></div>
      <div class="seed-meta-item"><div class="seed-meta-label">YIELD</div><div class="seed-meta-val">${seed.yield}g/m2</div></div>
      <div class="seed-meta-item"><div class="seed-meta-label">HEIGHT</div><div class="seed-meta-val">${seed.height}</div></div>
      <div class="seed-meta-item"><div class="seed-meta-label">DIFFICULTY</div><div class="seed-meta-val">${seed.difficulty}</div></div>
    </div>
    <div class="seed-notes">${seed.notes}</div>
    <div style="font-family:var(--mono);font-size:9px;color:var(--text-dim);margin-top:6px;">${seed.bank}</div>
    ${checkmark}
  </div>`;
}

/** Render the seed grid into the DOM. Reads filter state and selected seeds. */
export function renderSeeds() {
  const state = getState();
  const filtered = SEEDS.filter(s => matchesSearch(s) && matchesFilter(s));
  const html = filtered.map(s => buildSeedCard(s, state.selectedSeeds.includes(s.name))).join('');
  document.getElementById('seed-grid').innerHTML = html;
}

/** Toggle a seed's selection state and re-render. @param {string} name */
export function toggleSeed(name) {
  const state = getState();
  const index = state.selectedSeeds.indexOf(name);
  if (index === -1) { state.selectedSeeds.push(name); }
  else { state.selectedSeeds.splice(index, 1); }
  updateSelectedPanel();
  renderSeeds();
  const mixerEl = document.getElementById('strain-mixer-output');
  if (mixerEl) mixerEl.innerHTML = renderStrainMixer();
}

/** Update the selected seeds panel in the DOM. */
function updateSelectedPanel() {
  const state = getState();
  const panel = document.getElementById('selected-seeds-panel');
  const list = document.getElementById('selected-list');
  const count = document.getElementById('selected-count');

  if (!state.selectedSeeds.length) {
    panel.style.display = 'none';
    return;
  }

  panel.style.display = 'block';
  count.textContent = state.selectedSeeds.length;
  list.innerHTML = state.selectedSeeds
    .map(n => `<div class="selected-tag">${n}<button onclick="toggleSeed('${n}')">&times;</button></div>`)
    .join('');
}

/**
 * Set the active type filter and re-render.
 * @param {string} type
 * @param {HTMLElement} button
 */
export function filterByType(type, button) {
  currentFilter = type;
  document.querySelectorAll('.seed-filters .filter-btn')
    .forEach(b => b.classList.remove('active'));
  button.classList.add('active');
  renderSeeds();
}

/** Read search input and re-render seeds. */
export function filterSeeds() {
  currentSearch = document.getElementById('seed-search').value.toLowerCase();
  renderSeeds();
}

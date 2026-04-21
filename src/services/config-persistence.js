/**
 * @module services/config-persistence — Save/load grow configuration via localStorage.
 * Provides export to JSON file and import from JSON file.
 */

const STORAGE_KEY = 'growos-config-v1';

/**
 * @typedef {Object} SavedConfig
 * @property {number} plants
 * @property {string} medium
 * @property {string} style
 * @property {number} potSize
 * @property {string} light
 * @property {string} level
 * @property {string[]} selectedSeeds
 * @property {string} unitSystem
 * @property {string} theme
 * @property {number} savedAt - Unix timestamp
 */

/**
 * Save current state to localStorage.
 * @param {object} state - GrowState from app.js
 * @param {object} [extras] - Additional settings (unitSystem, theme)
 */
export function saveConfig(state, extras = {}) {
  const config = {
    plants: state.plants,
    medium: state.medium,
    style: state.style,
    potSize: state.potSize,
    light: state.light,
    level: state.level,
    selectedSeeds: state.selectedSeeds || [],
    unitSystem: extras.unitSystem || 'metric_cad',
    theme: extras.theme || 'dark',
    savedAt: Date.now()
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    return true;
  } catch {
    return false;
  }
}

/**
 * Load config from localStorage.
 * @returns {SavedConfig|null}
 */
export function loadConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/** Clear saved config from localStorage. */
export function clearConfig() {
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Export config as a downloadable JSON file.
 * @param {object} state
 */
export function exportConfigFile(state) {
  const config = { ...state, exportedAt: new Date().toISOString(), version: '2.0' };
  const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = `growos-config-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Import config from a JSON file.
 * @param {File} file
 * @returns {Promise<SavedConfig>}
 */
export function importConfigFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const config = JSON.parse(e.target.result);
        if (!config.plants || !config.medium) {
          reject(new Error('Invalid config file — missing required fields'));
          return;
        }
        resolve(config);
      } catch (err) {
        reject(new Error(`Parse error: ${err.message}`));
      }
    };
    reader.onerror = () => reject(new Error('File read error'));
    reader.readAsText(file);
  });
}

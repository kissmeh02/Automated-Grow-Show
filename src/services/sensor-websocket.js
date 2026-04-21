/**
 * @module services/sensor-websocket — Real-time ESPHome sensor connection.
 * Connects to ESPHome native API WebSocket for live pH/EC/temp/level readings.
 *
 * Usage:
 *   const ws = createSensorConnection('ws://growbox.local:6052');
 *   ws.onReading(reading => updateDashboard(reading));
 *   ws.connect();
 *   ws.disconnect();
 */

/**
 * @typedef {Object} SensorReading
 * @property {number} ph
 * @property {number} ec
 * @property {number} tempC
 * @property {number} reservoirLiters
 * @property {number} timestamp - Unix ms
 */

/**
 * @typedef {Object} SensorConnection
 * @property {function(): void} connect
 * @property {function(): void} disconnect
 * @property {function(function(SensorReading): void): void} onReading
 * @property {function(function(string): void): void} onError
 * @property {function(): boolean} isConnected
 * @property {function(): SensorReading|null} getLastReading
 */

const DEFAULT_RECONNECT_MS = 5000;
const MAX_RECONNECT_MS = 30000;
const RECONNECT_BACKOFF = 1.5;

/** ESPHome entity ID to reading field mapping */
const ENTITY_MAP = {
  'sensor.reservoir_ph': 'ph',
  'sensor.reservoir_ec': 'ec',
  'sensor.reservoir_temperature': 'tempC',
  'sensor.reservoir_level': 'reservoirLiters'
};

/**
 * Create a sensor WebSocket connection to an ESPHome device.
 * @param {string} url - WebSocket URL (e.g., 'ws://growbox.local:6052')
 * @returns {SensorConnection}
 */
export function createSensorConnection(url) {
  let ws = null;
  let readingCallback = null;
  let errorCallback = null;
  let lastReading = null;
  let reconnectMs = DEFAULT_RECONNECT_MS;
  let reconnectTimer = null;
  let intentionalClose = false;

  function handleMessage(event) {
    try {
      const msg = JSON.parse(event.data);
      if (msg.type !== 'state' || !msg.entity_id) return;

      const field = ENTITY_MAP[msg.entity_id];
      if (!field) return;

      if (!lastReading) {
        lastReading = { ph: 0, ec: 0, tempC: 0, reservoirLiters: 0, timestamp: 0 };
      }

      lastReading[field] = parseFloat(msg.state) || 0;
      lastReading.timestamp = Date.now();

      if (readingCallback) readingCallback({ ...lastReading });
    } catch (err) {
      if (errorCallback) errorCallback(`Parse error: ${err.message}`);
    }
  }

  function handleError(event) {
    if (errorCallback) errorCallback(`WebSocket error: ${event.type}`);
  }

  function handleClose() {
    if (intentionalClose) return;
    scheduleReconnect();
  }

  function scheduleReconnect() {
    if (reconnectTimer) return;
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      reconnectMs = Math.min(reconnectMs * RECONNECT_BACKOFF, MAX_RECONNECT_MS);
      connect();
    }, reconnectMs);
  }

  function connect() {
    intentionalClose = false;
    try {
      ws = new WebSocket(url);
      ws.onmessage = handleMessage;
      ws.onerror = handleError;
      ws.onclose = handleClose;
      ws.onopen = () => { reconnectMs = DEFAULT_RECONNECT_MS; };
    } catch (err) {
      if (errorCallback) errorCallback(`Connection failed: ${err.message}`);
      scheduleReconnect();
    }
  }

  function disconnect() {
    intentionalClose = true;
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
    if (ws) {
      ws.close();
      ws = null;
    }
  }

  return {
    connect,
    disconnect,
    onReading: (cb) => { readingCallback = cb; },
    onError: (cb) => { errorCallback = cb; },
    isConnected: () => ws && ws.readyState === WebSocket.OPEN,
    getLastReading: () => lastReading ? { ...lastReading } : null
  };
}

/**
 * Generate the ESPHome WebSocket connection URL for the dosing dashboard.
 * @param {string} hostname - ESPHome device hostname (e.g., 'growbox.local')
 * @param {number} [port=6052] - WebSocket port
 * @returns {string}
 */
export function buildWsUrl(hostname, port = 6052) {
  return `ws://${hostname}:${port}`;
}

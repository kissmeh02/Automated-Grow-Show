/**
 * @module renderers/dosing-ha — Home Assistant / ESPHome YAML config renderer.
 */

import { escapeHtml } from './dosing-shared.js';

/** Render ESPHome + Home Assistant YAML configuration snippets */
export function renderHomeAssistantConfig() {
  return `<div class="card" style="margin-top:16px;"><div class="card-tag">ESPHome Configuration</div>`
    + `<pre style="font-size:10px;overflow-x:auto;color:var(--green);background:var(--bg);padding:12px;border-radius:6px;">${escapeHtml(ESPHOME_YAML)}</pre></div>`
    + `<div class="card" style="margin-top:16px;"><div class="card-tag">Home Assistant Automation</div>`
    + `<pre style="font-size:10px;overflow-x:auto;color:var(--green);background:var(--bg);padding:12px;border-radius:6px;">${escapeHtml(HA_YAML)}</pre></div>`;
}

const ESPHOME_YAML = `# ESPHome — Peristaltic Pump Controller
esphome:
  name: grow-dosing-controller
  platform: ESP32
  board: esp32dev

i2c:
  sda: GPIO21
  scl: GPIO22

sensor:
  - platform: atlas_scientific
    address: 0x63
    id: ph_probe
    name: "Reservoir pH"
    update_interval: 30s

  - platform: atlas_scientific
    address: 0x64
    id: ec_probe
    name: "Reservoir EC"
    update_interval: 30s

  - platform: dallas
    address: 0x1234567890ABCDEF
    id: res_temp
    name: "Reservoir Temperature"

  - platform: ultrasonic
    trigger_pin: GPIO12
    echo_pin: GPIO14
    id: res_level
    name: "Reservoir Level"
    update_interval: 60s

switch:
  - platform: gpio
    pin: GPIO25
    id: pump_micro
    name: "Pump 1 — Flora Micro"
  - platform: gpio
    pin: GPIO26
    id: pump_gro
    name: "Pump 2 — Flora Gro"
  - platform: gpio
    pin: GPIO27
    id: pump_bloom
    name: "Pump 3 — Flora Bloom"
  - platform: gpio
    pin: GPIO32
    id: pump_calimagic
    name: "Pump 4 — CaliMagic"
  - platform: gpio
    pin: GPIO33
    id: pump_koolbloom
    name: "Pump 5 — Kool Bloom"
  - platform: gpio
    pin: GPIO18
    id: pump_ph_down
    name: "Pump 6 — pH Down"
  - platform: gpio
    pin: GPIO19
    id: pump_ph_up
    name: "Pump 7 — pH Up"`;

const HA_YAML = `# Home Assistant — Auto-Dosing Automation
automation:
  - alias: "Grow OS Auto-Dose"
    trigger:
      - platform: time_pattern
        hours: "/4"
    condition:
      - condition: numeric_state
        entity_id: sensor.reservoir_ph
        above: 4.5
        below: 7.5
      - condition: numeric_state
        entity_id: sensor.reservoir_ec
        below: 3.0
      - condition: numeric_state
        entity_id: sensor.reservoir_level
        above: 10
    action:
      - service: script.grow_dose_sequence

  - alias: "Grow OS Alarm Lockout"
    trigger:
      - platform: numeric_state
        entity_id: sensor.reservoir_ec
        above: 3.0
      - platform: numeric_state
        entity_id: sensor.reservoir_ph
        above: 7.5
      - platform: numeric_state
        entity_id: sensor.reservoir_ph
        below: 4.5
    action:
      - service: switch.turn_off
        target:
          entity_id:
            - switch.pump_1_flora_micro
            - switch.pump_2_flora_gro
            - switch.pump_3_flora_bloom
            - switch.pump_4_calimagic
            - switch.pump_5_kool_bloom
            - switch.pump_6_ph_down
            - switch.pump_7_ph_up
      - service: notify.pushover
        data:
          message: "GROW ALARM: Dosing locked out!"`;

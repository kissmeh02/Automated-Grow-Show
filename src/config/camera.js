/** @module config/camera — Camera monitoring system configuration */

/** Supported camera stream types */
export const STREAM_TYPES = {
  mjpeg: { name: 'MJPEG', port: 8081, path: '/stream', notes: 'ESP32-CAM default' },
  webrtc: { name: 'WebRTC', port: 8554, path: '/', notes: 'Go2RTC / Frigate' },
  snapshot: { name: 'Snapshot', port: 8080, path: '/capture', notes: 'Single frame capture' }
};

/** Default camera positions for a grow tent */
export const CAMERA_POSITIONS = [
  { id: 'canopy-top', name: 'Canopy Overhead', angle: 'top-down', purpose: 'Growth tracking, canopy coverage' },
  { id: 'side-profile', name: 'Side Profile', angle: 'lateral', purpose: 'Height tracking, branch structure' },
  { id: 'trichome-close', name: 'Trichome Closeup', angle: 'macro', purpose: 'Harvest timing, trichome state' },
  { id: 'root-zone', name: 'Root Zone', angle: 'low', purpose: 'Runoff monitoring, stem health' }
];

/** Color analysis thresholds for plant health (HSV ranges) */
export const HEALTH_COLORS = {
  healthyGreen: { hMin: 35, hMax: 85, sMin: 40, sMax: 100, vMin: 30, vMax: 100, label: 'Healthy', severity: 'ok' },
  lightGreen:   { hMin: 30, hMax: 50, sMin: 20, sMax: 60, vMin: 50, vMax: 100, label: 'Light green — possible N deficiency', severity: 'warn' },
  yellowing:    { hMin: 20, hMax: 35, sMin: 30, sMax: 100, vMin: 40, vMax: 100, label: 'Yellowing — nutrient issue', severity: 'warn' },
  browning:     { hMin: 10, hMax: 25, sMin: 20, sMax: 80, vMin: 20, vMax: 60, label: 'Brown/necrotic tissue', severity: 'alarm' },
  purple:       { hMin: 260, hMax: 320, sMin: 20, sMax: 80, vMin: 20, vMax: 80, label: 'Purple — cold stress or genetics', severity: 'info' },
  white:        { hMin: 0, hMax: 360, sMin: 0, sMax: 15, vMin: 80, vMax: 100, label: 'Powdery mildew / light bleaching', severity: 'alarm' }
};

/** Growth tracking measurement config */
export const GROWTH_TRACKING = {
  measurementIntervalHours: 24,
  heightCalibrationCm: 100,
  canopyCoverageThresholdPercent: 85,
  stretchAlertPercent: 15
};

/** Timelapse settings */
export const TIMELAPSE_CONFIG = {
  captureIntervalMinutes: 60,
  retentionDays: 120,
  frameRate: 24,
  resolution: { width: 1920, height: 1080 }
};

/** Pest detection reference patterns */
export const PEST_SIGNATURES = [
  { name: 'Spider Mites', visual: 'Fine webbing on undersides, tiny white/red dots', earlySign: 'Small yellow speckles on leaf tops', action: 'Neem oil spray, predator mites (Phytoseiulus)' },
  { name: 'Fungus Gnats', visual: 'Small black flies near soil surface', earlySign: 'Larvae in top 1" of medium', action: 'Sticky traps, BTi (Mosquito Bits), dry top layer' },
  { name: 'Thrips', visual: 'Silver/bronze streaks on leaves', earlySign: 'Tiny black dots (frass) on leaf surface', action: 'Spinosad spray, blue sticky traps' },
  { name: 'Aphids', visual: 'Clusters on new growth, sticky honeydew', earlySign: 'Curling new leaves, ants present', action: 'Insecticidal soap, ladybugs, neem' },
  { name: 'Whiteflies', visual: 'White cloud when plant shaken', earlySign: 'Tiny white insects on leaf undersides', action: 'Yellow sticky traps, insecticidal soap' },
  { name: 'Powdery Mildew', visual: 'White powder patches on leaves', earlySign: 'Small white spots, often lower canopy', action: 'Remove affected leaves, increase airflow, potassium bicarbonate spray' },
  { name: 'Bud Rot (Botrytis)', visual: 'Gray/brown mushy spots in dense buds', earlySign: 'Single brown sugar leaf in bud, gray fuzz', action: 'Remove affected bud + 2" beyond, reduce humidity <50%, increase airflow' }
];

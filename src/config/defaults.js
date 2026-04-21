/** @module config/defaults — Default state and description lookup maps */

/** @type {import('../app.js').GrowState} */
export const DEFAULT_STATE = {
  plants: 16,
  medium: 'coco',
  style: 'perpetual',
  potSize: 5,
  light: 'led',
  level: 'intermediate',
  tentSize: 'auto',
  selectedSeeds: []
};

/** @type {Record<string, string>} */
export const MEDIUM_DESCRIPTIONS = {
  coco: 'Fastest growth, best control, near-hydroponic results. Top feed or AutoPot compatible. Requires Cal-Mag. pH 5.8-6.2.',
  soil: 'Most forgiving. Use living supersoil for hands-off grows. pH 6.0-6.8. Slower but complex terpene profiles.',
  dwc: 'Fastest growth of any medium. Roots submerged in oxygenated nutrient solution. High maintenance.',
  nft: 'Thin film of nutrients over roots. Efficient water use. Requires precise pump timing.',
  ebb: 'Periodic flood/drain cycles. Very scalable. Reservoir management critical.',
  aero: 'Roots suspended in air, misted with nutrients. Fastest growth possible. Complex to build.'
};

/** @type {Record<string, string>} */
export const STYLE_DESCRIPTIONS = {
  perpetual: 'Two-tent system: Tent A (veg, 18/6) + Tent B (flower, 12/12). Continuous harvests every 8-10 weeks.',
  batch: 'All plants enter and exit together. Simpler management, single large harvest.',
  auto: 'Autoflowering varieties only. No light schedule flip needed. 70-90 days seed to harvest.',
  sog: 'Many small plants in 1-2 gal pots. 1 plant per sq ft. Fast cycles.',
  scrog: 'Net stretched at canopy height. Branches woven through net. Best g/watt.'
};

/** @type {Record<number, string>} */
export const POT_SIZE_DESCRIPTIONS = {
  1: 'SOG-style micro pots. 20-30g/plant.',
  3: 'Medium plants. 50-70g/plant.',
  5: 'Standard size. 60-100g/plant. Best all-around.',
  7: 'Large plants with LST/topping. 100-150g/plant.',
  10: 'XL plants, mainline training. 150-250g/plant.',
  25: 'Monster plants. 300-600g+/plant.'
};

/** @type {Record<string, string>} */
export const LIGHT_DESCRIPTIONS = {
  led: 'Best efficiency (2.5-3.5 umol/J). Lowest heat, full spectrum. Quantum board recommended.',
  hps: 'Proven technology. Higher heat and electricity. Bulbs replace every 1-2 seasons.',
  cmh: 'Best spectrum (closest to sunlight). Moderate efficiency. Good middle ground.',
  t5: 'Only for seedlings and clones. Insufficient for mature plants.'
};

/** @type {Record<string, string>} */
export const TENT_SIZE_DESCRIPTIONS = {
  '2x2': 'Micro grow. 1-2 plants max. Great for personal use or seedlings/clones.',
  '2x4': 'Compact rectangle. 2-4 plants. Good starter tent with room for equipment.',
  '3x3': 'Popular small tent. 2-4 plants with training. Excellent for beginners.',
  '4x4': 'The standard. 4-8 plants. Most popular size for home growers.',
  '4x8': 'Double wide. 6-16 plants. Ideal for perpetual veg/flower split.',
  '5x5': 'Spacious square. 6-12 plants. Room for SCROG nets and equipment.',
  '5x10': 'Large rectangle. 12-24 plants. Dedicated veg + flower rooms.',
  '10x10': 'Full room. 20-50 plants. Commercial micro-cultivation.',
  '10x20': 'Warehouse scale. 50-100+ plants. Full commercial operation.',
  auto: 'Automatically calculates tent size based on plant count and pot size.'
};

/** @type {Record<string, string>} */
export const LEVEL_DESCRIPTIONS = {
  beginner: 'Start with feminized seeds, 5-gal fabric pots, coco/perlite, and pre-mixed nutrients.',
  intermediate: 'Comfortable with pH/EC monitoring, LST training, and environmental control.',
  advanced: 'VPD monitoring, CO2 supplementation, advanced training. Optimize every variable.',
  commercial: 'Full environmental controllers, automated dosing, HVAC design, SOP documentation.'
};

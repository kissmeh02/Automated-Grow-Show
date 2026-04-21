/** @module data/plant-symptoms — Visual symptom database for deficiency diagnosis */

/**
 * @typedef {Object} Symptom
 * @property {string} id
 * @property {string} name
 * @property {'deficiency'|'toxicity'|'environmental'|'pest'} category
 * @property {string} element - Nutrient element or cause
 * @property {string[]} visualSigns - What it looks like
 * @property {string} affectedArea - Where on the plant
 * @property {string} pattern - How it spreads
 * @property {string[]} commonCauses
 * @property {string[]} fixes
 * @property {string} cameraDetectable - What the camera can see
 */

/** @type {Symptom[]} */
export const SYMPTOMS = [
  // ── MOBILE NUTRIENT DEFICIENCIES (show on OLD growth first) ──
  {
    id: 'n-def', name: 'Nitrogen Deficiency', category: 'deficiency', element: 'N',
    visualSigns: ['Lower leaves yellowing uniformly', 'Leaves fall off easily', 'Stunted growth', 'Pale green overall'],
    affectedArea: 'Lower/older leaves first',
    pattern: 'Bottom-up, uniform yellowing',
    commonCauses: ['Under-feeding', 'pH lockout (below 5.5 or above 7.0)', 'Root problems'],
    fixes: ['Increase Flora Micro + Gro', 'Check pH (target 6.0-6.5)', 'Check root health'],
    cameraDetectable: 'Uniform yellowing starting from bottom leaves, loss of green canopy coverage'
  },
  {
    id: 'p-def', name: 'Phosphorus Deficiency', category: 'deficiency', element: 'P',
    visualSigns: ['Dark green/blue leaves', 'Purple stems and petioles', 'Slow growth', 'Small buds'],
    affectedArea: 'Lower/older leaves, stems',
    pattern: 'Bottom-up, dark discoloration',
    commonCauses: ['Under-feeding in flower', 'Cold root zone (<18°C)', 'pH lockout (below 5.5)'],
    fixes: ['Increase Flora Bloom', 'Warm root zone', 'Check pH (target 5.8-6.2 in flower)'],
    cameraDetectable: 'Purple/dark stems, unusually dark leaves, slow canopy expansion'
  },
  {
    id: 'k-def', name: 'Potassium Deficiency', category: 'deficiency', element: 'K',
    visualSigns: ['Brown/burnt leaf edges', 'Yellowing between veins', 'Weak stems', 'Poor bud density'],
    affectedArea: 'Lower/older leaf edges',
    pattern: 'Bottom-up, leaf margins brown first',
    commonCauses: ['Under-feeding in flower', 'Over-watering', 'Salt buildup'],
    fixes: ['Increase Flora Bloom', 'Flush if EC > 2.5', 'Improve drainage'],
    cameraDetectable: 'Brown crispy leaf edges progressing inward, drooping canopy'
  },
  {
    id: 'mg-def', name: 'Magnesium Deficiency', category: 'deficiency', element: 'Mg',
    visualSigns: ['Interveinal yellowing (veins stay green)', 'Lower leaves affected first', 'Leaves curl up'],
    affectedArea: 'Lower/middle leaves',
    pattern: 'Bottom-up, veins remain green',
    commonCauses: ['Coco coir (buffers Mg)', 'RO water without CalMag', 'pH too low (<5.8)'],
    fixes: ['Add CaliMagic 2-3ml/4L', 'Raise pH to 6.0-6.2', 'Foliar spray Epsom salt 1tsp/L'],
    cameraDetectable: 'Yellow patches between green veins on lower leaves'
  },
  {
    id: 'ca-def', name: 'Calcium Deficiency', category: 'deficiency', element: 'Ca',
    visualSigns: ['Brown spots on new growth', 'Curled/distorted new leaves', 'Weak stems'],
    affectedArea: 'New growth (immobile nutrient)',
    pattern: 'Top-down, spots on new leaves',
    commonCauses: ['Coco without CalMag', 'RO water', 'pH below 5.8', 'High humidity'],
    fixes: ['Add CaliMagic 3-5ml/4L', 'Check pH (>5.8)', 'Reduce humidity'],
    cameraDetectable: 'Brown spots appearing on newest leaves at top of canopy'
  },

  // ── IMMOBILE NUTRIENT DEFICIENCIES (show on NEW growth first) ──
  {
    id: 'fe-def', name: 'Iron Deficiency', category: 'deficiency', element: 'Fe',
    visualSigns: ['New leaves yellow with green veins', 'Bright yellow new growth', 'Stunted tips'],
    affectedArea: 'Newest growth only',
    pattern: 'Top-down, interveinal chlorosis',
    commonCauses: ['pH too high (>6.5)', 'Over-watering', 'Excess phosphorus'],
    fixes: ['Lower pH to 5.8-6.2', 'Improve drainage', 'Chelated iron supplement'],
    cameraDetectable: 'Bright yellow new growth at canopy top while lower canopy stays green'
  },
  {
    id: 's-def', name: 'Sulfur Deficiency', category: 'deficiency', element: 'S',
    visualSigns: ['New leaves uniformly light green/yellow', 'Slow growth', 'Stiff leaves'],
    affectedArea: 'New growth',
    pattern: 'Top-down, uniform yellowing (unlike N which is bottom-up)',
    commonCauses: ['RO water without minerals', 'Rare with GH Flora (contains sulfur)'],
    fixes: ['Epsom salt 1tsp/4L', 'Check nutrient concentration'],
    cameraDetectable: 'Uniform pale new growth, distinct from N-def which starts at bottom'
  },

  // ── TOXICITIES ──
  {
    id: 'n-tox', name: 'Nitrogen Toxicity', category: 'toxicity', element: 'N',
    visualSigns: ['Very dark green leaves', 'Clawing leaf tips (bent down)', 'Shiny/waxy leaves'],
    affectedArea: 'Entire plant',
    pattern: 'All leaves darken, tips claw',
    commonCauses: ['Over-feeding', 'Hot soil/medium', 'Not reducing N in flower'],
    fixes: ['Flush with pH water', 'Reduce Micro + Gro', 'Switch to bloom ratios'],
    cameraDetectable: 'Unusually dark canopy, leaf tips curling downward (claw shape)'
  },
  {
    id: 'nute-burn', name: 'Nutrient Burn', category: 'toxicity', element: 'All',
    visualSigns: ['Brown/burnt leaf tips', 'Crispy edges', 'Tip browning progresses inward'],
    affectedArea: 'Leaf tips, all levels',
    pattern: 'Tips burn first, progresses to edges',
    commonCauses: ['EC too high', 'Over-feeding', 'Salt buildup in medium'],
    fixes: ['Flush with half-strength nutrients', 'Reduce EC by 0.2-0.4', 'Increase runoff'],
    cameraDetectable: 'Brown tips on multiple leaves across the canopy'
  },

  // ── ENVIRONMENTAL ──
  {
    id: 'heat-stress', name: 'Heat Stress', category: 'environmental', element: '-',
    visualSigns: ['Leaves curling up (taco)', 'Bleached tops', 'Foxtailing in flower'],
    affectedArea: 'Top of canopy (closest to light)',
    pattern: 'Top-down, worst directly under light',
    commonCauses: ['Light too close', 'Poor ventilation', 'Ambient temp > 30°C'],
    fixes: ['Raise lights', 'Increase ventilation', 'Add oscillating fans'],
    cameraDetectable: 'Leaf edges curling upward at canopy top, bleached/white tips'
  },
  {
    id: 'light-burn', name: 'Light Burn', category: 'environmental', element: '-',
    visualSigns: ['Bleached/white leaf tops', 'Yellow leaves that won\'t fall off', 'PPFD > 1200'],
    affectedArea: 'Tops closest to light only',
    pattern: 'Only affected leaves are at canopy peak',
    commonCauses: ['LED too close', 'PPFD too high', 'No dimmer used'],
    fixes: ['Raise light 6-12 inches', 'Dim to 75%', 'Use SCROG to flatten canopy'],
    cameraDetectable: 'White/bleached patches at canopy peak, green canopy below'
  },
  {
    id: 'overwater', name: 'Overwatering', category: 'environmental', element: '-',
    visualSigns: ['Drooping (whole leaf hangs)', 'Slow growth', 'Heavy pots'],
    affectedArea: 'Entire plant droops',
    pattern: 'Uniform drooping, leaves don\'t crisp',
    commonCauses: ['Watering too frequently', 'Poor drainage', 'Pot too large for plant'],
    fixes: ['Let medium dry out', 'Improve drainage (more perlite)', 'Reduce watering frequency'],
    cameraDetectable: 'Uniform drooping across entire canopy, no crisp/dry edges'
  }
];

/**
 * Find symptoms matching a set of visual observations.
 * @param {string[]} observations - e.g., ['yellowing', 'lower leaves', 'uniform']
 * @returns {Symptom[]} Matching symptoms sorted by relevance
 */
export function diagnoseSymptoms(observations) {
  const query = observations.map(o => o.toLowerCase());

  return SYMPTOMS
    .map(symptom => {
      const allText = [
        ...symptom.visualSigns,
        symptom.affectedArea,
        symptom.pattern,
        symptom.cameraDetectable
      ].join(' ').toLowerCase();

      const matchCount = query.filter(q => allText.includes(q)).length;
      return { symptom, matchCount };
    })
    .filter(r => r.matchCount > 0)
    .sort((a, b) => b.matchCount - a.matchCount)
    .map(r => r.symptom);
}

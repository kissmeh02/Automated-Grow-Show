/** @module renderers/diy — DIY project cards renderer */

const DIY_PROJECTS = [
  {
    tag: 'DIY LED PANEL',
    name: 'Samsung LM301H Quantum Board',
    estimate: '~$220 CAD vs $650 retail',
    body: 'Samsung LM301H QB288 boards x2\nMeanwell HLG-480H-54A driver\nAluminum heatsink + frame\n480W wall draw, 2.7 umol/J'
  },
  {
    tag: 'DIY SCROG NET',
    name: 'PVC Frame + Paracord Grid',
    estimate: '~$15-20 CAD',
    body: '3/4" PVC pipe + 90 degree elbows\n#550 paracord in 5cm grid\nRope ratchets for height adjust'
  },
  {
    tag: 'DIY CO2 (PASSIVE)',
    name: 'Yeast Fermentation',
    estimate: '$0-5 CAD',
    body: '2L bottles x6 per tent\nSugar + yeast + warm water\n~200-400ppm boost\nRefresh every 10-14 days'
  },
  {
    tag: 'DIY IRRIGATION',
    name: 'AutoPot-Style Float Valve',
    estimate: '~$80 CAD vs $350 retail',
    body: '1/4" LLDPE tubing + float valves\n100L HDPE tote elevated 45cm\nGravity fed, no pump, no timer\nZero electricity required'
  },
  {
    tag: 'DIY DRYING BOX',
    name: 'Controlled Dry Chamber',
    estimate: '~$10-20 CAD',
    body: 'Cardboard box + USB fan\nPassive intake holes\nDowel rods for hanging\nTarget 55-60% RH'
  },
  {
    tag: 'DIY ROSIN PRESS',
    name: '20-Ton Hydraulic Press',
    estimate: '~$200-300 CAD vs $800 retail',
    body: '20-ton hydraulic jack\nAluminum plates + heater pads\nPID temp controllers\nPress at 80-100C, solventless'
  }
];

/**
 * Render the DIY builds tab with project cards.
 * @returns {string} HTML string
 */
export function renderDiy() {
  const cards = DIY_PROJECTS.map(d =>
    `<div class="card"><div class="card-tag">${d.tag}</div>`
    + `<h3>${d.name}</h3>`
    + `<div style="font-family:var(--mono);font-size:9px;color:var(--amber);margin-bottom:10px;">${d.estimate}</div>`
    + `<div class="schematic" style="font-size:10px;padding:14px;">${d.body}</div></div>`
  ).join('');

  return `<div class="callout info"><strong>DIY Savings:</strong> Build your own LED panels, irrigation, and extraction equipment to reduce setup costs by 30-50%.</div>`
    + `<div class="grid-2">${cards}</div>`;
}

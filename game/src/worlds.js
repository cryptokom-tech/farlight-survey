// The Kestrel Reach: twelve chartable worlds, derelicts, nebulae and storm lanes.
// Near worlds pay little science; the far rim pays three times as much, so every
// route is a wager of fuel against the ledger.
import { CHART_W, CHART_H } from './config.js';
import { makeRng, range } from './rng.js';

const WORLD_DEFS = [
  { name: 'Verdance', kind: 'Garden world', r: 30, hue: ['#7fd98a', '#2e7d4f'], science: 10, note: 'Rain forests under twin moons. Pollen drifts like green snow.' },
  { name: 'Cindervale', kind: 'Volcanic world', r: 26, hue: ['#ffb37a', '#a03d1f'], science: 12, note: 'Basalt plains still warm. Sulfur vents sing at dusk.' },
  { name: 'Glassreef', kind: 'Ocean world', r: 34, hue: ['#8fe3f2', '#1f6f9e'], science: 16, note: 'A shallow sea over crystal shelves. Tides ring like bells.' },
  { name: 'Pale Shepherd', kind: 'Gas giant', r: 46, hue: ['#e8d9a8', '#9a7b3f'], science: 14, note: 'Banded storms herd a ring of icy shepherd moons.', ring: true },
  { name: 'Hollowmere', kind: 'Ice world', r: 24, hue: ['#dff4ff', '#5d84b8'], science: 15, note: 'A frozen lake covers a dark, warm ocean. Something knocks.' },
  { name: 'Brassica', kind: 'Desert world', r: 27, hue: ['#f2c879', '#a86f2c'], science: 13, note: 'Dune seas and a canyon of green copper towers.' },
  { name: 'Nightjar', kind: 'Tidally locked world', r: 25, hue: ['#b8a8e8', '#4a3d7d'], science: 20, note: 'One face in dawn forever. Migrating lights cross the terminator.' },
  { name: 'The Anvil', kind: 'Metallic world', r: 22, hue: ['#cfd6dd', '#5d6a76'], science: 22, note: 'A stripped iron core. Compasses spin; the ground hums.' },
  { name: 'Sable Crown', kind: 'Ringed giant', r: 44, hue: ['#d8b8e8', '#5d3d8a'], science: 24, note: 'Black rings of glassy dust. Radio echoes return changed.', ring: true },
  { name: 'Widow’s Lantern', kind: 'Lava moon', r: 20, hue: ['#ff9a7a', '#7d2418'], science: 28, note: 'A cracked moon glowing through its fractures. Beautiful, brief.' },
  { name: 'First Orchard', kind: 'Ancient garden', r: 31, hue: ['#a8e87a', '#3d7d2e'], science: 32, note: 'Orchard rows older than the Reach. Someone tended this once.' },
  { name: 'The Far Choir', kind: 'Resonant world', r: 29, hue: ['#7af2d9', '#1f7d6f'], science: 38, note: 'Standing stones hum in harmony. The log writes itself here.' },
];

const ANCHORS = [
  [0.30, 0.62], [0.42, 0.34], [0.55, 0.66], [0.38, 0.78],
  [0.63, 0.30], [0.50, 0.48], [0.70, 0.58], [0.78, 0.36],
  [0.66, 0.82], [0.86, 0.62], [0.88, 0.24], [0.94, 0.84],
];

export function buildReach(seed) {
  const rng = makeRng(seed * 7919 + 13);
  const worlds = WORLD_DEFS.map((def, i) => {
    const [ax, ay] = ANCHORS[i];
    return {
      id: 'w' + i,
      name: def.name, kind: def.kind, note: def.note,
      science: def.science, ring: !!def.ring,
      x: ax * CHART_W + range(rng, -40, 40),
      y: ay * CHART_H + range(rng, -40, 40),
      r: def.r, hue: def.hue,
      identified: false, charted: false, surveyed: 0,
      spin: range(rng, 0, Math.PI * 2),
    };
  });
  const port = { id: 'port', name: 'Port Meridian', kind: 'Survey station', x: 0.14 * CHART_W, y: 0.46 * CHART_H, r: 20 };
  const derelicts = [
    { id: 'd0', name: 'Derelict Kestrel-9', x: 0.47 * CHART_W, y: 0.56 * CHART_H, r: 13, identified: false, salvaged: false },
    { id: 'd1', name: 'Derelict Long Haul', x: 0.74 * CHART_W, y: 0.70 * CHART_H, r: 13, identified: false, salvaged: false },
    { id: 'd2', name: 'Derelict Vesper', x: 0.60 * CHART_W, y: 0.16 * CHART_H, r: 13, identified: false, salvaged: false },
  ];
  const nebulae = [
    { x: 0.56 * CHART_W, y: 0.44 * CHART_H, r: 210, hue: 'rgba(124,92,196,0.20)' },
    { x: 0.82 * CHART_W, y: 0.48 * CHART_H, r: 170, hue: 'rgba(64,150,190,0.18)' },
  ];
  const storms = [
    { x1: 0.44 * CHART_W, y1: 0.20 * CHART_H, x2: 0.68 * CHART_W, y2: 0.26 * CHART_H, w: 74, name: 'solar storm lane' },
    { x1: 0.58 * CHART_W, y1: 0.86 * CHART_H, x2: 0.84 * CHART_W, y2: 0.78 * CHART_H, w: 66, name: 'solar storm lane' },
  ];
  const stars = [];
  for (let i = 0; i < 520; i++) {
    stars.push({ x: rng() * CHART_W, y: rng() * CHART_H, r: range(rng, 0.6, 2.1), tw: range(rng, 0, 6.28), layer: i % 3 });
  }
  return { worlds, port, derelicts, nebulae, storms, stars };
}

export function dist(ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  return Math.hypot(dx, dy);
}

export function fuelEstimate(fromX, fromY, toX, toY) {
  return Math.max(1, Math.round(dist(fromX, fromY, toX, toY) / 62));
}

export function inStorm(reach, x, y) {
  for (const s of reach.storms) {
    const dx = s.x2 - s.x1, dy = s.y2 - s.y1;
    const len2 = dx * dx + dy * dy;
    let t = ((x - s.x1) * dx + (y - s.y1) * dy) / len2;
    t = Math.max(0, Math.min(1, t));
    const px = s.x1 + t * dx, py = s.y1 + t * dy;
    if (dist(x, y, px, py) < s.w / 2) return s;
  }
  return null;
}

export function inNebula(reach, x, y) {
  for (const n of reach.nebulae) if (dist(x, y, n.x, n.y) < n.r) return n;
  return null;
}

// Scan pulses identify unknown sites; surveys turn a close pass into science.
import { SCAN_RANGE, SCAN_COST, SURVEY_RANGE, SURVEY_SECONDS } from './config.js';
import { dist } from './worlds.js';

export function makeScanner() {
  return { pulses: [], surveying: null, progress: 0 };
}

export function fireScan(scanner, ship, reach, burn) {
  burn(SCAN_COST);
  scanner.pulses.push({ x: ship.x, y: ship.y, r: 8, max: SCAN_RANGE, hit: [] });
  const found = [];
  for (const w of reach.worlds) {
    if (!w.identified && dist(ship.x, ship.y, w.x, w.y) <= SCAN_RANGE) {
      w.identified = true;
      found.push(w);
    }
  }
  for (const d of reach.derelicts) {
    if (!d.identified && dist(ship.x, ship.y, d.x, d.y) <= SCAN_RANGE) {
      d.identified = true;
      found.push(d);
    }
  }
  return found;
}

export function stepScanner(scanner, dt) {
  for (const p of scanner.pulses) p.r += 340 * dt;
  scanner.pulses = scanner.pulses.filter((p) => p.r < p.max + 60);
}

export function nearestSite(ship, reach) {
  let best = null, bestD = Infinity;
  const consider = (site, kind) => {
    const d = dist(ship.x, ship.y, site.x, site.y);
    if (d < bestD) { bestD = d; best = { site, kind, d }; }
  };
  for (const w of reach.worlds) consider(w, 'world');
  for (const d of reach.derelicts) consider(d, 'derelict');
  consider(reach.port, 'port');
  return best;
}

export function surveyStep(scanner, ship, reach, holding, dt) {
  const near = nearestSite(ship, reach);
  if (!holding || !near || near.d > SURVEY_RANGE + near.site.r) {
    scanner.surveying = null;
    scanner.progress = 0;
    return null;
  }
  if (scanner.surveying !== near.site.id) {
    scanner.surveying = near.site.id;
    scanner.progress = 0;
  }
  scanner.progress += dt / SURVEY_SECONDS;
  if (scanner.progress >= 1) {
    scanner.progress = 0;
    scanner.surveying = null;
    return near;
  }
  return null;
}

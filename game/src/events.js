// Route hazards and windfalls: storm lanes, salvage caches, ancient signals.
import { STORM_DPS, CACHE_FUEL } from './config.js';
import { inStorm, dist } from './worlds.js';

export function makeEvents() {
  return { stormWarned: false, signalUsed: false, meteors: [] };
}

export function stepHazards(events, ship, reach, dt, hurt) {
  const storm = inStorm(reach, ship.x, ship.y);
  if (storm) {
    hurt(STORM_DPS * dt);
    if (!events.stormWarned) {
      events.stormWarned = true;
      return 'storm';
    }
  } else if (events.stormWarned) {
    events.stormWarned = false;
  }
  return null;
}

export function salvageCache(derelict) {
  derelict.salvaged = true;
  return CACHE_FUEL;
}

export function nearestUncharted(ship, reach) {
  let best = null, bestD = Infinity;
  for (const w of reach.worlds) {
    if (w.charted) continue;
    const d = dist(ship.x, ship.y, w.x, w.y);
    if (d < bestD) { bestD = d; best = w; }
  }
  return best;
}

export function chartWorld(world) {
  world.charted = true;
  world.identified = true;
  return world.science;
}

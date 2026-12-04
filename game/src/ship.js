// The survey ship Meridian: thrust, drift, boost and fuel burn.
import { CHART_W, CHART_H, THRUST, BOOST_MULT, DRAG, MAX_SPEED, FUEL_PER_THRUST, FUEL_PER_BOOST, IDLE_FUEL, NEBULA_DRAG } from './config.js';
import { inNebula } from './worlds.js';

export function makeShip(x, y) {
  return {
    x, y, vx: 0, vy: 0, angle: -0.4,
    thrusting: false, boosting: false,
    plume: 0, trail: [], travelled: 0,
  };
}

export function stepShip(ship, input, dt, reach, burn) {
  const ax = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const ay = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  ship.thrusting = ax !== 0 || ay !== 0;
  ship.boosting = ship.thrusting && input.boost;
  if (ship.thrusting) {
    const len = Math.hypot(ax, ay) || 1;
    const power = THRUST * (ship.boosting ? BOOST_MULT : 1);
    ship.vx += (ax / len) * power * dt;
    ship.vy += (ay / len) * power * dt;
    ship.angle = Math.atan2(ay, ax);
    burn((ship.boosting ? FUEL_PER_BOOST : FUEL_PER_THRUST) * dt);
  } else {
    burn(IDLE_FUEL * dt);
  }
  const drag = DRAG * (inNebula(reach, ship.x, ship.y) ? NEBULA_DRAG : 1);
  const keep = Math.exp(-drag * dt);
  ship.vx *= keep; ship.vy *= keep;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > MAX_SPEED) {
    ship.vx = ship.vx / speed * MAX_SPEED;
    ship.vy = ship.vy / speed * MAX_SPEED;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  ship.travelled += speed * dt;
  ship.x = Math.max(24, Math.min(CHART_W - 24, ship.x));
  ship.y = Math.max(24, Math.min(CHART_H - 24, ship.y));
  ship.plume += ((ship.thrusting ? 1 : 0) - ship.plume) * Math.min(1, dt * 9);
  ship.trail.push({ x: ship.x, y: ship.y, a: 0.5 });
  if (ship.trail.length > 46) ship.trail.shift();
  for (const p of ship.trail) p.a *= Math.exp(-dt * 1.6);
}

export function shipSpeed(ship) {
  return Math.hypot(ship.vx, ship.vy);
}

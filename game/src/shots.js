// Deterministic screenshot staging (?shot=chart|scan|discovery|end&seed=7).
// Each stage puts the Meridian mid-expedition so a real browser render shows
// the ship, worlds worth reaching, the resource gauges and the discovery log.
export function stageShot(name, api) {
  const state = api.state();
  const reach = state.reach;
  const byName = (n) => reach.worlds.find((w) => w.name === n);

  if (name === 'chart') {
    const verdance = byName('Verdance');
    const glassreef = byName('Glassreef');
    const shepherd = byName('Pale Shepherd');
    for (const w of [verdance, glassreef, shepherd]) { w.identified = true; }
    verdance.charted = true; glassreef.charted = true;
    state.science = 26; state.fuel = 64; state.hull = 88; state.day = 8.4;
    state.ship.x = glassreef.x - 235; state.ship.y = glassreef.y + 105;
    state.ship.angle = 2.65; state.ship.plume = 1; state.ship.thrusting = true;
    state.ship.vx = -110; state.ship.vy = 55;
    for (let i = 0; i < 16; i++) state.ship.trail.push({ x: state.ship.x + i * 9, y: state.ship.y - i * 4.5, a: 0.5 - i * 0.02 });
    state.target = shepherd;
    api.setPhase('play'); api.hideOverlay(api.hud);
    api.logDiscovery(api.hud, state, 'Verdance — Garden world', 10, verdance.note);
    api.logDiscovery(api.hud, state, 'Glassreef — Ocean world', 16, glassreef.note);
    api.logNote(api.hud, state, 'Scan identified: Pale Shepherd (Gas giant, +14) · Derelict Kestrel-9 (derelict).');
    api.showBanner(api.hud, 'COURSE PLOTTED', 'Pale Shepherd · Gas giant', '≈14 fuel to the ringed giant. Storm lane reported north of the course.', 999, 0);
  } else if (name === 'scan') {
    const nightjar = byName('Nightjar');
    const anvil = byName('The Anvil');
    nightjar.identified = true; anvil.identified = true;
    byName('Glassreef').charted = true; byName('Glassreef').identified = true;
    state.science = 41; state.fuel = 52; state.hull = 81; state.day = 13.2;
    state.ship.x = nightjar.x - 260; state.ship.y = nightjar.y + 90;
    state.ship.angle = 0.25; state.ship.plume = 0.7; state.ship.thrusting = true;
    state.target = nightjar;
    state.scanner.pulses.push({ x: state.ship.x, y: state.ship.y, r: 300, max: 460, hit: [] });
    api.setPhase('play'); api.hideOverlay(api.hud);
    api.logDiscovery(api.hud, state, 'Glassreef — Ocean world', 16, byName('Glassreef').note);
    api.logNote(api.hud, state, 'Scan identified: Nightjar (Tidally locked world, +20) · The Anvil (Metallic world, +22).');
    api.showBanner(api.hud, 'SCAN ANSWERED', '2 sites identified', 'Nightjar (+20 science) · The Anvil (+22 science). The Anvil is farther — and richer.', 999, 0);
  } else if (name === 'discovery') {
    const choir = byName('The Far Choir');
    const orchard = byName('First Orchard');
    const crown = byName('Sable Crown');
    for (const w of [choir, orchard, crown]) w.identified = true;
    choir.charted = true; crown.charted = true;
    byName('Glassreef').charted = true; byName('Glassreef').identified = true;
    byName('Nightjar').charted = true; byName('Nightjar').identified = true;
    state.science = 106; state.fuel = 31; state.hull = 74; state.day = 21.6;
    state.ship.x = choir.x - 120; state.ship.y = choir.y - 60;
    state.ship.angle = 0.6; state.ship.plume = 0.4;
    state.target = orchard;
    api.setPhase('play'); api.hideOverlay(api.hud);
    api.logDiscovery(api.hud, state, 'Sable Crown — Ringed giant', 24, crown.note);
    api.logDiscovery(api.hud, state, 'The Far Choir — Resonant world', 38, choir.note);
    api.logNote(api.hud, state, 'Ledger at 106 of 120. First Orchard (+32) would finish it — if the fuel holds.');
    api.showBanner(api.hud, 'NEW DISCOVERY', 'The Far Choir · Resonant world', '+38 science filed. Ledger: 106 / 120. One more far world, then home.', 999, 0);
  } else if (name === 'end') {
    for (const w of reach.worlds) { w.identified = true; }
    for (const n of ['Verdance', 'Glassreef', 'Pale Shepherd', 'Nightjar', 'Sable Crown', 'First Orchard', 'The Far Choir']) {
      byName(n).charted = true;
    }
    state.science = 144; state.fuel = 18; state.hull = 69; state.day = 26.3;
    state.ship.x = reach.port.x + 170; state.ship.y = reach.port.y + 150;
    state.ship.angle = 2.8;
    api.setPhase('end');
    api.logDiscovery(api.hud, state, 'First Orchard — Ancient garden', 32, byName('First Orchard').note);
    api.logDiscovery(api.hud, state, 'The Far Choir — Resonant world', 38, byName('The Far Choir').note);
    api.logNote(api.hud, state, 'Ledger complete. Docked at Port Meridian with the chart filed.');
    api.showEnd(api.hud, state, true, 'The Meridian docks with a full ledger. Twelve worlds, charted and filed — the Reach has a map at last.');
  }
  api.updateGauges(api.hud, state);
  api.updateTarget(api.hud, state);
}

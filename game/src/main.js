// Farlight Survey main loop: mission state, survey outcomes, win and loss.
import { START_FUEL, START_HULL, MISSION_DAYS, SCIENCE_GOAL, DAY_SECONDS, TRAVEL_DAY_RATE, SURVEY_RANGE } from './config.js';
import { seedFromQuery } from './rng.js';
import { buildReach, dist } from './worlds.js';
import { makeShip, stepShip, shipSpeed } from './ship.js';
import { makeScanner, fireScan, stepScanner, surveyStep } from './scan.js';
import { makeEvents, stepHazards, salvageCache, chartWorld } from './events.js';
import { makeCamera, followCamera, drawChart, pickSite } from './render.js';
import { makeHud, updateGauges, updateTarget, logDiscovery, logNote, showBanner, stepBanner, showTitle, showEnd, hideOverlay } from './hud.js';
import { makeInput } from './input.js';
import { wakeAudio, scanPing, discoveryChime, warningTone, dockTone } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('chart');
const ctx = canvas.getContext('2d');
const hud = makeHud();
const cam = makeCamera();
const seed = seedFromQuery();

let state = null;
let phase = 'title';

function newMission() {
  const reach = buildReach(seed);
  state = {
    reach,
    ship: makeShip(reach.port.x + 90, reach.port.y + 30),
    scanner: makeScanner(),
    events: makeEvents(),
    fuel: START_FUEL, hull: START_HULL, science: 0, day: 0,
    target: null, time: 0, lastTravel: 0,
  };
  phase = 'title';
  hud.logList.innerHTML = '';
  logNote(hud, state, 'Undocked from Port Meridian. The Reach is uncharted; the ledger is blank.');
  updateGauges(hud, state);
  updateTarget(hud, state);
  showTitle(hud);
}

const input = makeInput(canvas, (px, py) => {
  if (phase !== 'play') return;
  const site = pickSite(cam, state.reach, px, py);
  if (site) {
    state.target = site;
    updateTarget(hud, state);
  }
}, () => wakeAudio());

function burnFuel(amount) {
  state.fuel = Math.max(0, state.fuel - amount);
}

function hurtHull(amount) {
  state.hull = Math.max(0, state.hull - amount);
}

function completeSurvey(near) {
  const { site, kind } = near;
  if (kind === 'world') {
    if (site.charted) {
      showBanner(hud, 'ALREADY CHARTED', site.name, 'This world is filed in the ledger.', 2.2, state.time);
      return;
    }
    const gained = chartWorld(site);
    state.science += gained;
    logDiscovery(hud, state, site.name + ' — ' + site.kind, gained, site.note);
    showBanner(hud, 'NEW DISCOVERY', site.name + ' · ' + site.kind, `+${gained} science filed. Ledger: ${state.science} / ${SCIENCE_GOAL}.`, 3.4, state.time);
    discoveryChime();
    if (state.science >= SCIENCE_GOAL) {
      logNote(hud, state, 'Ledger complete. Plot a course home to Port Meridian and dock.');
      state.target = state.reach.port;
    }
  } else if (kind === 'derelict') {
    if (site.salvaged) {
      showBanner(hud, 'SALVAGE', site.name, 'Her tanks are already dry.', 2.2, state.time);
      return;
    }
    site.identified = true;
    const fuel = salvageCache(site);
    state.fuel = Math.min(START_FUEL, state.fuel + fuel);
    logNote(hud, state, `Salvaged ${site.name}: +${fuel} fuel siphoned from her tanks.`);
    showBanner(hud, 'FUEL CACHE', site.name, `+${fuel} fuel. The far rim looks reachable again.`, 3.2, state.time);
    discoveryChime();
  } else if (kind === 'port') {
    dockTone();
    if (state.science >= SCIENCE_GOAL) {
      endMission(true, 'The Meridian docks with a full ledger. Twelve worlds, charted and filed — the Reach has a map at last.');
    } else {
      endMission(false, `You docked with only ${state.science} of ${SCIENCE_GOAL} science. The survey board files the chart as incomplete.`);
    }
  }
  updateGauges(hud, state);
  updateTarget(hud, state);
}

function endMission(won, reason) {
  phase = 'end';
  showEnd(hud, state, won, reason);
}

function stepPlay(dt) {
  state.time += dt;
  if (input.scanQueued) {
    input.scanQueued = false;
    if (state.fuel > 0) {
      const found = fireScan(state.scanner, state.ship, state.reach, burnFuel);
      scanPing();
      if (found.length > 0) {
        const names = found.map((f) => f.science !== undefined ? `${f.name} (${f.kind}, +${f.science})` : `${f.name} (derelict)`).join(' · ');
        logNote(hud, state, 'Scan identified: ' + names + '.');
        showBanner(hud, 'SCAN ANSWERED', found.length + (found.length === 1 ? ' site identified' : ' sites identified'), names, 2.8, state.time);
        if (!state.target) state.target = found[0];
      }
    }
  }
  const canThrust = state.fuel > 0;
  stepShip(state.ship, canThrust ? input : { ...input, up: false, down: false, left: false, right: false, boost: false }, dt, state.reach, burnFuel);
  stepScanner(state.scanner, dt);
  const hazard = stepHazards(state.events, state.ship, state.reach, dt, hurtHull);
  if (hazard === 'storm') {
    warningTone();
    showBanner(hud, 'WARNING', 'Solar storm lane', 'Hull is taking damage. Burn clear of the lane.', 2.6, state.time);
    logNote(hud, state, 'Crossed a solar storm lane; hull scorched by charged dust.');
  }
  const done = surveyStep(state.scanner, state.ship, state.reach, input.survey, dt);
  if (done) completeSurvey(done);
  const travelled = state.ship.travelled - state.lastTravel;
  state.lastTravel = state.ship.travelled;
  state.day += dt / DAY_SECONDS + (travelled / 1000) * TRAVEL_DAY_RATE / DAY_SECONDS * 4;
  updateGauges(hud, state);
  updateTarget(hud, state);
  stepBanner(hud, state.time);
  if (state.hull <= 0) endMission(false, 'The hull gives way in the dark. The Meridian drifts, her ledger unfinished.');
  else if (state.day >= MISSION_DAYS) endMission(false, 'Day 30. The survey window closes with the Meridian still out in the Reach.');
  else if (state.fuel <= 0 && shipSpeed(state.ship) < 4) {
    const nearPort = dist(state.ship.x, state.ship.y, state.reach.port.x, state.reach.port.y) <= SURVEY_RANGE + state.reach.port.r;
    if (!nearPort) endMission(false, 'Tanks dry and way lost. The Meridian coasts to a stop between worlds.');
  }
}

function resize() {
  const rect = canvas.parentElement.getBoundingClientRect();
  canvas.width = Math.max(320, Math.round(rect.width));
  canvas.height = Math.max(240, Math.round(rect.height));
}

addEventListener('resize', resize);
resize();
newMission();

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot, { state: () => state, setPhase: (p) => { phase = p; }, hud, hideOverlay, showEnd, updateGauges, updateTarget, logDiscovery, logNote, showBanner });

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (input.restartQueued) {
    input.restartQueued = false;
    newMission();
  }
  if (phase === 'title' && input.started) {
    phase = 'play';
    hideOverlay(hud);
    showBanner(hud, 'SURVEY ORDERS', 'Chart the Kestrel Reach', 'Scan with Space. Survey worlds with E. Reach 120 science, then dock home.', 3.6, state.time);
  }
  if (phase === 'play' && !shot) stepPlay(dt);
  followCamera(cam, state.ship, canvas.width, canvas.height);
  drawChart(ctx, cam, state, now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

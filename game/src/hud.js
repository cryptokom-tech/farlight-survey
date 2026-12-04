// DOM console: gauges, nav target card, discovery log, banners and overlays.
import { SCIENCE_GOAL, MISSION_DAYS } from './config.js';
import { dist, fuelEstimate, inStorm } from './worlds.js';

const el = (id) => document.getElementById(id);

export function makeHud() {
  return {
    fuelFill: el('fuel-fill'), fuelNum: el('fuel-num'), fuelGauge: el('gauge-fuel'),
    hullFill: el('hull-fill'), hullNum: el('hull-num'), hullGauge: el('gauge-hull'),
    scienceNum: el('science-num'), dayNum: el('day-num'),
    targetBody: el('target-body'), logList: el('log-list'),
    banner: el('banner'), overlay: el('overlay'), status: el('status'),
    bannerUntil: 0,
  };
}

export function updateGauges(hud, state) {
  const fuel = Math.max(0, Math.round(state.fuel));
  const hull = Math.max(0, Math.round(state.hull));
  hud.fuelFill.style.width = fuel + '%';
  hud.fuelNum.textContent = String(fuel);
  hud.fuelGauge.classList.toggle('low', fuel <= 22);
  hud.hullFill.style.width = hull + '%';
  hud.hullNum.textContent = String(hull);
  hud.hullGauge.classList.toggle('low', hull <= 30);
  hud.scienceNum.textContent = String(state.science);
  hud.dayNum.textContent = String(Math.min(MISSION_DAYS, Math.floor(state.day) + 1));
}

export function updateTarget(hud, state) {
  const t = state.target;
  if (!t) {
    hud.targetBody.innerHTML = 'No course plotted. Click a world, or press <b>Space</b> to scan.';
    return;
  }
  const d = Math.round(dist(state.ship.x, state.ship.y, t.x, t.y));
  const est = fuelEstimate(state.ship.x, state.ship.y, t.x, t.y);
  const storm = inStorm(state.reach, t.x, t.y) || inStorm(state.reach, (state.ship.x + t.x) / 2, (state.ship.y + t.y) / 2);
  let head, detail;
  if (t.id === 'port') {
    head = '<span class="t-name">Port Meridian</span> · <span class="t-kind">Survey station</span>';
    detail = state.science >= SCIENCE_GOAL
      ? 'Ledger complete. Dock here to file the chart.'
      : `Docking files the chart. Science so far: <b>${state.science} / ${SCIENCE_GOAL}</b>.`;
  } else if (t.kind && t.science !== undefined) {
    if (!t.identified && !t.charted) {
      head = '<span class="t-name">Uncharted signal</span>';
      detail = 'Unknown world. Close to scan range and pulse with <b>Space</b>.';
    } else {
      head = `<span class="t-name">${t.name}</span> · <span class="t-kind">${t.kind}</span>`;
      detail = t.charted
        ? 'Charted and filed in the ledger.'
        : `Survey value <b>+${t.science} science</b>. ${t.note}`;
    }
  } else {
    head = `<span class="t-name">${t.identified ? t.name : 'Faint hulk'}</span> · <span class="t-kind">Derelict</span>`;
    detail = t.salvaged ? 'Salvaged. Her tanks are dry.' : 'A drifting hulk. Survey her for a fuel cache.';
  }
  const fuelLine = est > state.fuel
    ? `<span class="warn">Needs ≈${est} fuel — more than you carry. Find a cache or a nearer world.</span>`
    : `Course ≈${d} units · ≈${est} fuel.`;
  const stormLine = storm ? '<br><span class="warn">Course crosses a solar storm lane — hull will suffer.</span>' : '';
  hud.targetBody.innerHTML = head + '<br>' + detail + '<br>' + fuelLine + stormLine;
}

export function logDiscovery(hud, state, name, science, note) {
  const li = document.createElement('li');
  const day = Math.min(MISSION_DAYS, Math.floor(state.day) + 1);
  li.innerHTML = `<span class="l-day">DAY ${day}</span> · <span class="l-name">${name}</span> <span class="l-sci">+${science} SCIENCE</span><br><span class="l-note">${note}</span>`;
  hud.logList.prepend(li);
  hud.status.textContent = `Discovery: ${name}, plus ${science} science.`;
}

export function logNote(hud, state, text) {
  const li = document.createElement('li');
  const day = Math.min(MISSION_DAYS, Math.floor(state.day) + 1);
  li.innerHTML = `<span class="l-day">DAY ${day}</span> · <span class="l-note">${text}</span>`;
  hud.logList.prepend(li);
}

export function showBanner(hud, kicker, title, sub, seconds, now) {
  hud.banner.innerHTML = `<div class="banner-kicker">${kicker}</div><div class="banner-title">${title}</div><div class="banner-sub">${sub}</div>`;
  hud.banner.hidden = false;
  hud.bannerUntil = now + seconds;
}

export function stepBanner(hud, now) {
  if (!hud.banner.hidden && now > hud.bannerUntil) hud.banner.hidden = true;
}

export function showTitle(hud) {
  hud.overlay.innerHTML =
    '<h2>KESTREL REACH SURVEY</h2><h1>FARLIGHT SURVEY</h1>' +
    '<p>You are the survey ship <b>Meridian</b>. Twelve worlds wait in the Reach — ' +
    'near ones pay little, the far rim pays richly, and every leg burns fuel you cannot replace.</p>' +
    '<p>Scan to identify worlds, survey them for science, salvage derelicts when the tanks run low, ' +
    'and mind the storm lanes. Reach <b>120 science</b> and dock at <b>Port Meridian</b> before day 30.</p>' +
    '<p class="press">Press <b>Enter</b> or click to begin the survey</p>';
  hud.overlay.hidden = false;
}

export function showEnd(hud, state, won, reason) {
  const charted = state.reach.worlds.filter((w) => w.charted).length;
  hud.overlay.innerHTML =
    (won ? '<h2>SURVEY FILED</h2><h1>CHART COMPLETE</h1>' : '<h2>SURVEY LOST</h2><h1>THE REACH KEEPS ITS SECRETS</h1>') +
    `<p>${reason}</p>` +
    `<p class="ledger">Science filed: <b>${state.science}</b> · Worlds charted: <b>${charted} of 12</b><br>` +
    `Fuel remaining: <b>${Math.max(0, Math.round(state.fuel))}</b> · Hull: <b>${Math.max(0, Math.round(state.hull))}%</b> · Day <b>${Math.min(MISSION_DAYS, Math.floor(state.day) + 1)}</b></p>` +
    '<p class="press">Press <b>R</b> to chart a new Reach</p>';
  hud.overlay.hidden = false;
}

export function hideOverlay(hud) {
  hud.overlay.hidden = true;
}

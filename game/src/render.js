// Canvas rendering: starfield, worlds, the Meridian, scan pulses and minimap.
import { CHART_W, CHART_H, COLORS } from './config.js';
import { dist } from './worlds.js';

export function makeCamera() {
  return { x: 0, y: 0, w: 960, h: 640 };
}

export function followCamera(cam, ship, viewW, viewH) {
  cam.w = viewW; cam.h = viewH;
  cam.x = Math.max(0, Math.min(CHART_W - viewW, ship.x - viewW / 2));
  cam.y = Math.max(0, Math.min(CHART_H - viewH, ship.y - viewH / 2));
  if (CHART_W < viewW) cam.x = (CHART_W - viewW) / 2;
  if (CHART_H < viewH) cam.y = (CHART_H - viewH) / 2;
}

function sx(cam, x) { return x - cam.x; }
function sy(cam, y) { return y - cam.y; }

export function drawChart(ctx, cam, state, t) {
  const { reach, ship, scanner, target } = state;
  ctx.fillStyle = COLORS.ink;
  ctx.fillRect(0, 0, cam.w, cam.h);
  drawStars(ctx, cam, reach, t);
  drawGrid(ctx, cam);
  drawNebulae(ctx, cam, reach);
  drawStorms(ctx, cam, reach, t);
  drawCourse(ctx, cam, ship, target);
  for (const d of reach.derelicts) drawDerelict(ctx, cam, d, t);
  for (const w of reach.worlds) drawWorld(ctx, cam, w, t, target);
  drawPort(ctx, cam, reach.port, t);
  drawPulses(ctx, cam, scanner);
  drawShip(ctx, cam, ship, t);
  drawSurveyRing(ctx, cam, state);
  drawMinimap(ctx, cam, state);
  drawVignette(ctx, cam);
}

function drawStars(ctx, cam, reach, t) {
  for (const s of reach.stars) {
    const par = [0.35, 0.6, 0.9][s.layer];
    const x = ((s.x - cam.x * par) % (cam.w + 40) + cam.w + 40) % (cam.w + 40) - 20;
    const y = ((s.y - cam.y * par) % (cam.h + 40) + cam.h + 40) % (cam.h + 40) - 20;
    const tw = 0.55 + 0.45 * Math.sin(t * 1.7 + s.tw);
    ctx.globalAlpha = (0.35 + s.layer * 0.25) * tw;
    ctx.fillStyle = s.layer === 2 ? '#eaf2ff' : '#aebfe0';
    ctx.beginPath();
    ctx.arc(x, y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawGrid(ctx, cam) {
  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 1;
  const step = 200;
  ctx.beginPath();
  for (let x = Math.floor(cam.x / step) * step; x < cam.x + cam.w; x += step) {
    ctx.moveTo(sx(cam, x), 0); ctx.lineTo(sx(cam, x), cam.h);
  }
  for (let y = Math.floor(cam.y / step) * step; y < cam.y + cam.h; y += step) {
    ctx.moveTo(0, sy(cam, y)); ctx.lineTo(cam.w, sy(cam, y));
  }
  ctx.stroke();
}

function drawNebulae(ctx, cam, reach) {
  for (const n of reach.nebulae) {
    const x = sx(cam, n.x), y = sy(cam, n.y);
    const g = ctx.createRadialGradient(x, y, 10, x, y, n.r);
    g.addColorStop(0, n.hue);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, n.r, 0, Math.PI * 2); ctx.fill();
  }
}

function drawStorms(ctx, cam, reach, t) {
  for (const s of reach.storms) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,138,122,0.30)';
    ctx.lineWidth = s.w;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx(cam, s.x1), sy(cam, s.y1));
    ctx.lineTo(sx(cam, s.x2), sy(cam, s.y2));
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,190,140,0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 12]);
    ctx.lineDashOffset = -t * 30;
    ctx.beginPath();
    ctx.moveTo(sx(cam, s.x1), sy(cam, s.y1));
    ctx.lineTo(sx(cam, s.x2), sy(cam, s.y2));
    ctx.stroke();
    ctx.restore();
    label(ctx, sx(cam, (s.x1 + s.x2) / 2), sy(cam, (s.y1 + s.y2) / 2) - s.w / 2 - 8, 'SOLAR STORM', '#ff9a8a', 10);
  }
}

function drawCourse(ctx, cam, ship, target) {
  if (!target) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(127,216,232,0.65)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([7, 7]);
  ctx.beginPath();
  ctx.moveTo(sx(cam, ship.x), sy(cam, ship.y));
  ctx.lineTo(sx(cam, target.x), sy(cam, target.y));
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = COLORS.signal;
  ctx.beginPath();
  ctx.arc(sx(cam, target.x), sy(cam, target.y), (target.r || 16) + 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function label(ctx, x, y, text, color, size) {
  ctx.font = `700 ${size}px "Segoe UI", Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(3,6,14,0.72)';
  const w = ctx.measureText(text).width + 10;
  ctx.fillRect(x - w / 2, y - size - 3, w, size + 7);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function drawWorld(ctx, cam, w, t, target) {
  const x = sx(cam, w.x), y = sy(cam, w.y);
  if (x < -120 || y < -120 || x > cam.w + 120 || y > cam.h + 120) return;
  const known = w.identified || w.charted;
  if (!known) {
    ctx.save();
    ctx.strokeStyle = 'rgba(143,166,201,0.75)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 5]);
    ctx.beginPath(); ctx.arc(x, y, w.r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#8fa6c9';
    ctx.font = '800 19px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', x, y + 7);
    ctx.restore();
    label(ctx, x, y - w.r - 10, 'UNCHARTED SIGNAL', '#8fa6c9', 10);
    return;
  }
  const g = ctx.createRadialGradient(x - w.r * 0.35, y - w.r * 0.4, w.r * 0.15, x, y, w.r);
  g.addColorStop(0, w.hue[0]);
  g.addColorStop(1, w.hue[1]);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, w.r, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, w.r, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.ellipse(x - w.r * 0.25, y - w.r * 0.3, w.r * 0.55, w.r * 0.22, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.20)';
  ctx.beginPath();
  ctx.ellipse(x + w.r * 0.4, y + w.r * 0.35, w.r * 0.6, w.r * 0.3, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (w.ring) {
    ctx.save();
    ctx.strokeStyle = 'rgba(244,233,200,0.75)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(x, y, w.r * 1.65, w.r * 0.42, -0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  if (w.charted) {
    ctx.strokeStyle = COLORS.brass;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(x, y, w.r + 6, 0, Math.PI * 2); ctx.stroke();
    label(ctx, x, y - w.r - 14, '✓ ' + w.name.toUpperCase(), COLORS.paper, 12);
  } else {
    label(ctx, x, y - w.r - 14, w.name.toUpperCase(), '#cfe0f5', 12);
  }
  if (target && target.id === w.id) {
    label(ctx, x, y + w.r + 24, w.kind + ' · +' + w.science + ' science', COLORS.signal, 11);
  }
}

function drawPort(ctx, cam, port, t) {
  const x = sx(cam, port.x), y = sy(cam, port.y);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(t * 0.25);
  ctx.strokeStyle = COLORS.brass;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, port.r, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, port.r * 0.45, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * port.r * 0.45, Math.sin(a) * port.r * 0.45);
    ctx.lineTo(Math.cos(a) * port.r, Math.sin(a) * port.r);
    ctx.stroke();
  }
  ctx.restore();
  label(ctx, x, y - port.r - 12, 'PORT MERIDIAN', COLORS.brass, 12);
  label(ctx, x, y + port.r + 22, 'dock to finish the survey', '#8fa6c9', 10);
}

function drawDerelict(ctx, cam, d, t) {
  const x = sx(cam, d.x), y = sy(cam, d.y);
  if (x < -80 || y < -80 || x > cam.w + 80 || y > cam.h + 80) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.7 + Math.sin(t * 0.4 + d.x) * 0.08);
  ctx.fillStyle = d.salvaged ? '#4a5566' : '#9aa7b8';
  ctx.fillRect(-14, -5, 28, 10);
  ctx.fillRect(-4, -11, 8, 22);
  ctx.fillStyle = d.salvaged ? '#39424f' : '#c8d4e4';
  ctx.fillRect(10, -3, 8, 6);
  ctx.restore();
  if (!d.salvaged && Math.sin(t * 3 + d.y) > 0.4) {
    ctx.fillStyle = COLORS.brass;
    ctx.beginPath(); ctx.arc(x + 14, y - 8, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  label(ctx, x, y - 22, d.identified ? d.name.toUpperCase() : 'FAINT HULK', d.salvaged ? '#6d7d94' : '#c8d4e4', 10);
}

function drawPulses(ctx, cam, scanner) {
  for (const p of scanner.pulses) {
    const a = Math.max(0, 1 - p.r / p.max);
    ctx.save();
    ctx.strokeStyle = `rgba(127,216,232,${0.75 * a + 0.1})`;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(sx(cam, p.x), sy(cam, p.y), p.r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = `rgba(127,216,232,${0.3 * a})`;
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(sx(cam, p.x), sy(cam, p.y), p.r * 0.92, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
}

function drawShip(ctx, cam, ship, t) {
  for (const p of ship.trail) {
    ctx.fillStyle = `rgba(127,216,232,${p.a * 0.35})`;
    ctx.beginPath(); ctx.arc(sx(cam, p.x), sy(cam, p.y), 3.2, 0, Math.PI * 2); ctx.fill();
  }
  const x = sx(cam, ship.x), y = sy(cam, ship.y);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ship.angle);
  if (ship.plume > 0.05) {
    const flick = 0.85 + 0.3 * Math.sin(t * 40);
    const len = (ship.boosting ? 40 : 26) * ship.plume * flick;
    const g = ctx.createLinearGradient(-12, 0, -12 - len, 0);
    g.addColorStop(0, 'rgba(255,240,190,0.95)');
    g.addColorStop(0.4, 'rgba(242,176,78,0.8)');
    g.addColorStop(1, 'rgba(217,123,47,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-11, -4.5); ctx.lineTo(-12 - len, 0); ctx.lineTo(-11, 4.5);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#e8eef7';
  ctx.beginPath();
  ctx.moveTo(18, 0); ctx.lineTo(-6, -8); ctx.lineTo(-12, -13); ctx.lineTo(-9, 0); ctx.lineTo(-12, 13); ctx.lineTo(-6, 8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2c4a7d';
  ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-2, -5); ctx.lineTo(-2, 5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = COLORS.signal;
  ctx.beginPath(); ctx.arc(6, 0, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  label(ctx, x, y - 26, 'SV MERIDIAN', '#eaf2ff', 10.5);
}

function drawSurveyRing(ctx, cam, state) {
  const { scanner, reach } = state;
  if (!scanner.surveying) return;
  const site = [...reach.worlds, ...reach.derelicts, reach.port].find((s) => s.id === scanner.surveying);
  if (!site) return;
  const x = sx(cam, site.x), y = sy(cam, site.y);
  ctx.save();
  ctx.strokeStyle = COLORS.brass;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(x, y, (site.r || 16) + 16, -Math.PI / 2, -Math.PI / 2 + scanner.progress * Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  label(ctx, x, y + (site.r || 16) + 36, 'SURVEYING…', COLORS.brass, 11);
}

function drawMinimap(ctx, cam, state) {
  const { reach, ship } = state;
  const mw = 196, mh = 128, mx = 14, my = cam.h - mh - 14;
  ctx.save();
  ctx.fillStyle = 'rgba(6,11,24,0.88)';
  ctx.fillRect(mx, my, mw, mh);
  ctx.strokeStyle = '#33507f';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(mx, my, mw, mh);
  const px = (x) => mx + x / CHART_W * mw;
  const py = (y) => my + y / CHART_H * mh;
  ctx.strokeStyle = 'rgba(143,166,201,0.5)';
  ctx.strokeRect(px(cam.x), py(cam.y), cam.w / CHART_W * mw, cam.h / CHART_H * mh);
  for (const w of reach.worlds) {
    ctx.fillStyle = w.charted ? COLORS.brass : (w.identified ? '#cfe0f5' : '#5d7194');
    ctx.beginPath(); ctx.arc(px(w.x), py(w.y), w.charted ? 3.4 : 2.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = COLORS.brass;
  ctx.fillRect(px(reach.port.x) - 3, py(reach.port.y) - 3, 6, 6);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(px(ship.x), py(ship.y), 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8fa6c9';
  ctx.font = '700 9.5px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('KESTREL REACH', mx + 7, my + 14);
  ctx.restore();
}

function drawVignette(ctx, cam) {
  const g = ctx.createRadialGradient(cam.w / 2, cam.h / 2, cam.h * 0.45, cam.w / 2, cam.h / 2, cam.h * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, cam.w, cam.h);
}

export function screenToWorld(cam, px, py) {
  return { x: px + cam.x, y: py + cam.y };
}

export function pickSite(cam, reach, px, py) {
  const w = screenToWorld(cam, px, py);
  let best = null, bestD = 90;
  for (const s of [...reach.worlds, ...reach.derelicts, reach.port]) {
    const d = dist(w.x, w.y, s.x, s.y);
    if (d < bestD) { bestD = d; best = s; }
  }
  return best;
}

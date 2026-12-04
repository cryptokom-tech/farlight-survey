// Soft console cues with WebAudio: scan ping, discovery chime, warning tone.
let ctx = null;

export function wakeAudio() {
  if (ctx) return;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch {
    ctx = null;
  }
}

function tone(freq, dur, type, gain, slideTo) {
  if (!ctx) return;
  const t0 = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export function scanPing() {
  tone(880, 0.35, 'sine', 0.06, 1320);
}

export function discoveryChime() {
  tone(660, 0.22, 'sine', 0.07);
  setTimeout(() => tone(990, 0.3, 'sine', 0.07), 110);
  setTimeout(() => tone(1320, 0.42, 'sine', 0.05), 230);
}

export function warningTone() {
  tone(220, 0.3, 'triangle', 0.08, 165);
}

export function dockTone() {
  tone(440, 0.25, 'sine', 0.06);
  setTimeout(() => tone(587, 0.35, 'sine', 0.06), 130);
}

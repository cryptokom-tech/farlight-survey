// Keyboard and mouse helm input for the Meridian.
export function makeInput(canvas, onPlot, onAnyKey) {
  const input = {
    up: false, down: false, left: false, right: false,
    boost: false, survey: false, scanQueued: false,
    started: false, restartQueued: false,
  };
  const keys = {
    KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down',
    KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
  };
  addEventListener('keydown', (e) => {
    onAnyKey();
    if (keys[e.code]) { input[keys[e.code]] = true; e.preventDefault(); }
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') input.boost = true;
    if (e.code === 'KeyE') input.survey = true;
    if (e.code === 'Space') { input.scanQueued = true; e.preventDefault(); }
    if (e.code === 'Enter') input.started = true;
    if (e.code === 'KeyR') input.restartQueued = true;
  });
  addEventListener('keyup', (e) => {
    if (keys[e.code]) input[keys[e.code]] = false;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') input.boost = false;
    if (e.code === 'KeyE') input.survey = false;
  });
  canvas.addEventListener('pointerdown', (e) => {
    onAnyKey();
    input.started = true;
    const rect = canvas.getBoundingClientRect();
    onPlot(e.clientX - rect.left, e.clientY - rect.top);
  });
  return input;
}

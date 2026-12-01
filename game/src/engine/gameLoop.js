// gameLoop.js — EMBERFALL's fixed-step loop: simulation advances in exact
// 1/60s steps (however the display refreshes) and rendering happens once
// per animation frame, so burn rates and wolf paces are frame-rate proof.
export function startLoop(update, render) {
  const STEP = 1 / 60;
  let acc = 0, last = performance.now(), raf = 0, stopped = false;
  const frame = (now) => {
    if (stopped) return;
    raf = requestAnimationFrame(frame);
    let dt = (now - last) / 1000;
    last = now;
    if (dt > 0.25) dt = 0.25;
    acc += dt;
    let guard = 0;
    while (acc >= STEP && guard < 8) { update(STEP); acc -= STEP; guard++; }
    if (guard >= 8) acc = 0;
    render();
  };
  raf = requestAnimationFrame(frame);
  return { stop() { stopped = true; cancelAnimationFrame(raf); } };
}

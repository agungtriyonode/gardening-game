// TASK: fixed-step loop (120 Hz sim, render every rAF) for live play.

function startFixedLoop(stepFn, renderFn) {
  const STEP = 1 / 120;
  let acc = 0;
  let last = -1;
  function frame(ts) {
    if (last < 0) last = ts;
    let dt = (ts - last) / 1000;
    last = ts;
    if (dt > 0.25) dt = 0.25;
    acc += dt;
    while (acc >= STEP) { stepFn(STEP); acc -= STEP; }
    renderFn();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

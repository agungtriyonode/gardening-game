// TASK: boot (live play vs ?shot= staging), input wiring, sounds.
// ?shot=cover|rootflow|harvest|season stages that scene through the real
// rules, paints it, sets window.__shotReady. ?seed=N fixes the world.

function renderFrame(ctx, world, pointer) {
  drawGarden(ctx, world, pointer);
  drawHud(ctx, world);
  drawOverlays(ctx, world);
}

function bootGame() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seedParam = Number.parseInt(params.get('seed') || '', 10);
  const seed = Number.isInteger(seedParam) ? seedParam : 20261202;
  let world = createWorld(seed);
  const pointer = createPointer(canvas);
  let panelRects = { waterY: 0, endY: 0 };

  function renderOnce() { renderFrame(ctx, world, pointer); }

  if (shot) {
    runShotScene(shot, world);
    renderOnce();
    document.documentElement.dataset.ready = '1';
    window.__shotReady = true;
    return;
  }

  let runSeed = seed;

  function sfx(name) { playSfx(name); }

  function handleClick(x, y) {
    unlockAudio();
    // Side panel: seed cards, water tool, end day.
    for (let k = 0; k < PLANT_ORDER.length; k += 1) {
      const r = seedCardRect(k);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        world.tool = 'plant';
        world.seedSel = PLANT_ORDER[k];
        return;
      }
    }
    if (x >= PANEL_X && x <= PANEL_X + PANEL_W) {
      if (y >= panelRects.waterY && y <= panelRects.waterY + 44) { world.tool = 'water'; return; }
      if (y >= panelRects.endY && y <= panelRects.endY + 48) { if (!world.over) endDay(world); return; }
    }
    // Garden plots.
    for (let i = world.plots.length - 1; i >= 0; i -= 1) {
      const xy = plotXY(i);
      if (x >= xy.x && x <= xy.x + PLOT_W && y >= xy.y && y <= xy.y + PLOT_H) {
        clickPlot(world, i);
        return;
      }
    }
  }

  function handleKey(key) {
    if (key === '1' || key === '2' || key === '3') {
      world.tool = 'plant';
      world.seedSel = PLANT_ORDER[Number(key) - 1];
    } else if (key === 'w' || key === 'W') world.tool = 'water';
    else if (key === 'Enter' || key === ' ') { unlockAudio(); if (!world.over) endDay(world); }
    else if (key === 'r' || key === 'R') { runSeed += 1; world = createWorld(runSeed); }
    else if (key === 'm' || key === 'M') setMuted(!isMuted());
  }

  function stepOnce(dt) {
    while (pointer.clicks.length > 0) { const c = pointer.clicks.shift(); handleClick(c.x, c.y); }
    while (pointer.keys.length > 0) handleKey(pointer.keys.shift());
    stepWorldFx(world, dt);
    const evs = drainWorldEvents(world);
    for (let i = 0; i < evs.length; i += 1) sfx(evs[i].type);
  }

  // drawHud returns the panel button positions the click handler needs.
  function renderWithRects() {
    drawGarden(ctx, world, pointer);
    panelRects = drawHud(ctx, world);
    drawOverlays(ctx, world);
  }

  startFixedLoop(stepOnce, renderWithRects);
}

bootGame();

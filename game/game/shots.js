// TASK: screenshot scenes (?shot=cover|rootflow|harvest|season). Each one
// plays the REAL rules — the same plantAt/waterAt/harvestAt/endDay calls a
// player's clicks make — through a short scripted sequence of days, so the
// frame is a moment a real game genuinely reaches. Same seed, same frame.

function fx(world, seconds) {
  const steps = Math.round(seconds * 120);
  for (let i = 0; i < steps; i += 1) stepWorldFx(world, 1 / 120);
  drainWorldEvents(world);
}

function plant(world, id, plot) { world.seedSel = id; world.tool = 'plant'; return plantAt(world, plot); }
function pour(world, plot) { return waterAt(world, plot); }

function stageCover(world) {
  // Day 1: a tomato, a lettuce and a radish go in; all three watered.
  plant(world, 'tomato', 1); plant(world, 'lettuce', 4); plant(world, 'radish', 9);
  pour(world, 1); pour(world, 4); pour(world, 9);
  endDay(world);
  // Day 2: a second lettuce joins; the day-1 crops and the newcomer drink.
  plant(world, 'lettuce', 5);
  pour(world, 1); pour(world, 4); pour(world, 5); pour(world, 9);
  endDay(world);
  // Day 3: the day-1 radish is ripe, sprouts go in, one more pour uphill.
  plant(world, 'radish', 0); plant(world, 'tomato', 6); plant(world, 'lettuce', 2);
  world.tool = 'water';
  world.selPlot = 5;
  pour(world, 5);
  world.banner = null;
  fx(world, 0.3);
}

function stageRootflow(world) {
  // Day 1: one lettuce uphill and a tomato below it, both watered.
  plant(world, 'lettuce', 0); plant(world, 'tomato', 4);
  pour(world, 0); pour(world, 4);
  endDay(world);
  // Day 2: two fresh lettuces join the row — then ONE pour at the top plot.
  // The streams in this frame are ROOTFLOW itself, mid-seep, carrying the
  // pour downhill to neighbours that were never touched by the can.
  plant(world, 'lettuce', 1); plant(world, 'lettuce', 2);
  world.tool = 'water';
  world.selPlot = 0;
  pour(world, 0);
  world.banner = null;
  fx(world, 0.22);
}

function stageHarvest(world) {
  plant(world, 'radish', 5); plant(world, 'radish', 6); plant(world, 'tomato', 9); plant(world, 'lettuce', 1);
  pour(world, 5); pour(world, 6); pour(world, 9); pour(world, 1);
  endDay(world);
  pour(world, 5); pour(world, 6); pour(world, 9); pour(world, 1);
  endDay(world);
  // Morning of day 3: both radishes are ripe. Harvest one — the popup and
  // the basket count are the real payoff, frozen mid-float.
  harvestAt(world, 5);
  world.selPlot = 6;
  world.tool = 'plant';
  world.banner = null;
  fx(world, 0.45);
}

/** A plain honest autopilot: harvest ripe, keep the living watered first,
 * and only plant what the remaining cans can also water today. */
function autoDay(world) {
  const cycle = ['radish', 'lettuce', 'tomato', 'lettuce'];
  for (let i = 0; i < world.plots.length; i += 1) if (isMature(world, i)) harvestAt(world, i);
  function thirstiest() {
    let best = -1;
    for (let i = 0; i < world.plots.length; i += 1) {
      if (world.plots[i].plant && (best < 0 || world.plots[i].moisture < world.plots[best].moisture)) best = i;
    }
    return best;
  }
  let guard = 0;
  while (world.can > 0 && guard < 12) {
    guard += 1;
    const t = thirstiest();
    if (t < 0 || world.plots[t].moisture >= 70) break;
    pour(world, t);
  }
  let active = 0;
  for (let i = 0; i < world.plots.length; i += 1) if (world.plots[i].plant) active += 1;
  for (let i = 0; i < world.plots.length && world.can > 0 && active < 6; i += 1) {
    if (!world.plots[i].plant && plant(world, cycle[i % cycle.length], i)) {
      active += 1;
      pour(world, i);
    }
  }
  endDay(world);
}

function stageSeason(world) {
  // Seven honest days of play bring the season shift: the banner is up,
  // and the soil below still holds last night's moisture — carried over.
  for (let d = 0; d < 7; d += 1) autoDay(world);
  world.popups.length = 0;
  world.flowFx.length = 0;
  // First morning of summer: one pour, and ROOTFLOW spreads it as always.
  world.tool = 'water';
  let target = -1;
  for (let i = 0; i < world.plots.length; i += 1) {
    if (world.plots[i].plant && (target < 0 || world.plots[i].moisture < world.plots[target].moisture)) target = i;
  }
  if (target >= 0) { world.selPlot = target; pour(world, target); }
  fx(world, 0.5);
}

const SHOT_STAGES = {
  cover: stageCover,
  rootflow: stageRootflow,
  harvest: stageHarvest,
  season: stageSeason,
};

function runShotScene(name, world) {
  const fn = SHOT_STAGES[name] || stageCover;
  fn(world);
}

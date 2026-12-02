// TASK: RAINROOT world state + rules. A 12-plot terraced garden on a dry
// slope, 14 days, two seasons. Plant, water (ROOTFLOW carries it downhill),
// harvest on each crop's own schedule. Soil moisture and fertility persist
// overnight; a dry spell and the Spring->Summer shift change the terms.

const WEATHERS = [
  // day:      1        2        3         4        5       6       7
  'sun', 'sun', 'cloud', 'sun', 'dry', 'dry', 'cloud',
  // day:      8        9        10        11       12      13      14
  'rain', 'sun', 'dry', 'sun', 'cloud', 'dry', 'sun',
];
const EVAP = { sun: 17, cloud: 11, dry: 29, rain: 0 };
const CAN_PER_DAY = 4;
const WATER_ADD = 46;

function plotXY(i) {
  const col = i % GRID_COLS;
  const row = Math.floor(i / GRID_COLS);
  return {
    x: GARDEN_X + row * ROW_STEP_X + col * (PLOT_W + PLOT_GAP_X),
    y: GARDEN_Y + row * (PLOT_H + PLOT_GAP_Y),
  };
}

function createWorld(seed) {
  const rng = createRng(seed);
  const plots = [];
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i += 1) {
    plots.push({
      plant: null,        // plant id or null
      age: 0,             // mornings of good water so far
      wilt: 0,            // consecutive thirsty day-ends
      perfect: true,      // never wilted
      moisture: 26 + rng.int(0, 10),
      fertility: 78,
    });
  }
  return {
    rng: rng,
    day: 1,
    plots: plots,
    seeds: { radish: 6, lettuce: 5, tomato: 4 },
    basket: { radish: 0, lettuce: 0, tomato: 0 },
    coins: 0,
    score: 0,
    can: CAN_PER_DAY,
    tool: 'plant',        // 'plant' | 'water'
    seedSel: 'radish',
    selPlot: 4,
    gardenerAt: 4,
    flowFx: [],           // live water streams {from,to,t,strength}
    popups: [],           // floating texts {x,y,t,text,color}
    events: [],           // sfx events {type}
    banner: null,         // {title, sub, t} season/day banner
    over: false,
    stats: { planted: 0, harvested: 0, died: 0, watered: 0 },
    time: 0,
  };
}

function weatherOf(world) { return WEATHERS[world.day - 1] || 'sun'; }
function seasonOf(world) { return world.day < SEASON_SHIFT_DAY ? 'Spring' : 'Summer'; }

function emit(world, type) { world.events.push({ type: type }); }
function drainWorldEvents(world) { const e = world.events; world.events = []; return e; }

function popup(world, plotIdx, text, color) {
  const xy = plotXY(plotIdx);
  world.popups.push({ x: xy.x + PLOT_W / 2, y: xy.y + 6, t: 0, text: text, color: color });
}

function plantAt(world, i) {
  const p = world.plots[i];
  if (p.plant || world.over) return false;
  const id = world.seedSel;
  if (world.seeds[id] <= 0) { emit(world, 'deny'); return false; }
  world.seeds[id] -= 1;
  p.plant = id; p.age = 0; p.wilt = 0; p.perfect = true;
  world.gardenerAt = i;
  world.stats.planted += 1;
  emit(world, 'plant');
  return true;
}

function waterAt(world, i) {
  const p = world.plots[i];
  if (world.over) return false;
  if (world.can <= 0) { emit(world, 'deny'); return false; }
  world.can -= 1;
  p.moisture = clamp(p.moisture + WATER_ADD, 0, 100);
  world.gardenerAt = i;
  world.stats.watered += 1;
  emit(world, 'water');
  flowSettle(world); // ROOTFLOW: the pour immediately seeps downhill
  return true;
}

function isMature(world, i) {
  const p = world.plots[i];
  return p.plant !== null && p.age >= PLANTS[p.plant].days;
}

function harvestAt(world, i) {
  const p = world.plots[i];
  if (!isMature(world, i)) return false;
  const def = PLANTS[p.plant];
  let gain = def.value;
  if (p.perfect) gain = Math.round(gain * 1.5);
  if (p.fertility >= 70) gain += 2;
  world.coins += gain;
  world.score += gain * 10;
  world.basket[p.plant] += 1;
  world.seeds[p.plant] += 1; // a harvested plant returns a seed
  popup(world, i, '+' + gain + (p.perfect ? ' PERFECT' : ''), p.perfect ? '#c98a12' : '#2e6b2a');
  p.plant = null; p.age = 0; p.wilt = 0;
  p.fertility = clamp(p.fertility - 16, 10, 100);
  world.gardenerAt = i;
  world.stats.harvested += 1;
  emit(world, 'harvest');
  return true;
}

/** Click logic for a plot: harvest if ripe, else use the current tool. */
function clickPlot(world, i) {
  world.selPlot = i;
  if (isMature(world, i)) return harvestAt(world, i);
  if (world.tool === 'water') return waterAt(world, i);
  if (world.plots[i].plant) { world.gardenerAt = i; return true; }
  return plantAt(world, i);
}

function endDay(world) {
  if (world.over) return;
  const w = weatherOf(world);
  // Rain soaks every plot before anything drinks.
  if (w === 'rain') {
    for (let i = 0; i < world.plots.length; i += 1) {
      world.plots[i].moisture = clamp(world.plots[i].moisture + 34, 0, 100);
    }
    flowSettle(world);
  }
  for (let i = 0; i < world.plots.length; i += 1) {
    const p = world.plots[i];
    // Evaporation, then the crop drinks, then ROOTFLOW evens the terrace out.
    p.moisture = clamp(p.moisture - EVAP[w], 0, 100);
    if (p.plant) {
      const def = PLANTS[p.plant];
      const before = p.moisture;
      p.moisture = clamp(p.moisture - def.need, 0, 100);
      if (before >= def.minMoist) {
        p.age += 1;
        p.wilt = 0;
      } else {
        p.wilt += 1;
        p.perfect = false;
        if (p.wilt >= 2) {
          popup(world, i, 'WITHERED', '#a33327');
          p.plant = null; p.age = 0; p.wilt = 0;
          world.stats.died += 1;
          emit(world, 'wither');
        } else {
          popup(world, i, 'THIRSTY', '#a33327');
        }
      }
      if (p.plant) p.fertility = clamp(p.fertility - 3, 10, 100);
    } else {
      p.fertility = clamp(p.fertility + 4, 10, 100); // fallow soil recovers
    }
  }
  flowSettle(world); // overnight seepage: tomorrow inherits this soil
  world.day += 1;
  world.can = CAN_PER_DAY;
  if (world.day === SEASON_SHIFT_DAY) {
    world.banner = { title: 'SUMMER BEGINS', sub: 'The dry season: soil loses water faster', t: 0 };
    emit(world, 'season');
  } else if (world.day > SEASON_DAYS) {
    world.over = true;
    world.banner = { title: 'SEASON COMPLETE', sub: 'Final score ' + world.score, t: 0 };
    emit(world, 'season');
  } else {
    world.banner = { title: 'DAY ' + world.day, sub: seasonOf(world) + ' · ' + weatherName(w), t: 0 };
    emit(world, 'day');
  }
}

function weatherName(w) {
  return { sun: 'Sunny', cloud: 'Cloudy', dry: 'Dry spell', rain: 'Rain' }[w] || w;
}

/** Per-frame cosmetic advance: streams, popups, banner. Sim itself is turn-based. */
function stepWorldFx(world, dt) {
  world.time += dt;
  for (let i = world.flowFx.length - 1; i >= 0; i -= 1) {
    world.flowFx[i].t += dt * 1.6;
    if (world.flowFx[i].t >= 1) world.flowFx.splice(i, 1);
  }
  for (let i = world.popups.length - 1; i >= 0; i -= 1) {
    world.popups[i].t += dt;
    world.popups[i].y -= dt * 26;
    if (world.popups[i].t >= 1.4) world.popups.splice(i, 1);
  }
  if (world.banner) {
    world.banner.t += dt;
    if (world.banner.t >= 2.6) world.banner = null;
  }
}

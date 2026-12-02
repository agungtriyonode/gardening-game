// test-sim.mjs — Mecha Gate 0b points 1 + 2 (verification, NOT a feature).
// Loads the REAL sim files (classic scripts, in load order) in a vm context
// and runs them headless: (1) ROOTFLOW must change outcomes — same water,
// different placement relative to the channels, must harvest/wither on
// different days; moisture must survive endDay into the next morning and
// feed growth; water must be scarce (4 cans, 12 plots). (2) Worst player —
// random-click fuzz + a 14-day no-action run — must never throw, never
// soft-lock, and must reach the end screen with a final score + replay.
// Run: `node test-sim.mjs`. Exit 0 = all assertions pass.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const SIM_FILES = [
  'game/core/consts.js',
  'game/core/rng.js',
  'game/core/mathx.js',
  'game/sim/plants.js',
  'game/sim/flow.js',
  'game/sim/world.js',
];
const src = SIM_FILES.map((f) => readFileSync(new URL(f, import.meta.url), 'utf8')).join('\n');
const ctx = vm.createContext({ console });
vm.runInContext(
  src +
    '\n;globalThis.__api = { createWorld, createRng, plantAt, waterAt, harvestAt, endDay, isMature, clickPlot, PLANTS, CAN_PER_DAY, WATER_ADD, FLOW_HOLD, GRID_COLS, GRID_ROWS };',
  ctx,
);
const api = ctx.__api;
const { createWorld, createRng, plantAt, waterAt, harvestAt, endDay, isMature, clickPlot } = api;

let failures = 0;
function check(cond, label, detail) {
  console.log((cond ? 'PASS' : 'FAIL') + ': ' + label + (detail !== undefined ? ' — ' + detail : ''));
  if (!cond) failures += 1;
}

// ---- Point 1a: water is scarce (4 cans a day, 12 plots) ----
{
  const w = createWorld(7);
  const results = [];
  for (let k = 0; k < 5; k += 1) results.push(waterAt(w, 0));
  console.log('  cans: pour results day 1 = [' + results.join(', ') + '], cans left = ' + w.can);
  check(
    results[0] && results[1] && results[2] && results[3] && results[4] === false && w.can === 0,
    'water scarcity: 4 cans only, 5th pour refused',
    'CAN_PER_DAY=' + api.CAN_PER_DAY + ' plots=' + api.GRID_COLS * api.GRID_ROWS,
  );
}

// ---- Point 1b: ROOTFLOW consequence — same seed, same 1 can/day on plot 0,
// lettuce planted (A) at the top of the channel vs (B) at the far end,
// plus (C) control: lettuce at the far end watered directly. ----
function runLettuce(seed, plot, pourPlot) {
  const w = createWorld(seed);
  w.seedSel = 'lettuce';
  w.tool = 'plant';
  plantAt(w, plot);
  const log = [];
  let harvestDay = null;
  let witheredDay = null;
  for (let d = 1; d <= 14; d += 1) {
    log.push('day' + w.day + ': moist=' + w.plots[plot].moisture.toFixed(1) + ' age=' + w.plots[plot].age + ' wilt=' + w.plots[plot].wilt);
    if (isMature(w, plot)) {
      harvestAt(w, plot);
      harvestDay = w.day;
      break;
    }
    if (!w.plots[plot].plant) {
      witheredDay = w.day;
      break;
    }
    w.tool = 'water';
    waterAt(w, pourPlot);
    endDay(w);
    if (w.over) break;
  }
  return { harvestDay, witheredDay, died: w.stats.died, log };
}
const A = runLettuce(7, 0, 0);
const B = runLettuce(7, 11, 0);
const C = runLettuce(7, 11, 11);
console.log('  A lettuce@0 pour@0  : ' + JSON.stringify(A.log));
console.log('    -> harvest day ' + A.harvestDay + ', withered day ' + A.witheredDay);
console.log('  B lettuce@11 pour@0 : ' + JSON.stringify(B.log));
console.log('    -> harvest day ' + B.harvestDay + ', withered day ' + B.witheredDay);
console.log('  C lettuce@11 pour@11: ' + JSON.stringify(C.log));
console.log('    -> harvest day ' + C.harvestDay + ', withered day ' + C.witheredDay);
check(
  A.harvestDay !== null && (B.witheredDay !== null || (B.harvestDay !== null && B.harvestDay > A.harvestDay)),
  'ROOTFLOW changes the outcome: lettuce at the channel head harvests, same water at the far end does not',
  'A harvest day ' + A.harvestDay + ' vs B harvest ' + B.harvestDay + ' / withered ' + B.witheredDay,
);
check(
  C.harvestDay !== null,
  'control: the far-end plot itself is viable when watered directly',
  'C harvest day ' + C.harvestDay,
);

// ---- Point 1c: moisture carries overnight and feeds growth ----
{
  const w = createWorld(7);
  w.seedSel = 'radish';
  w.tool = 'plant';
  plantAt(w, 0);
  w.tool = 'water';
  waterAt(w, 0);
  const beforeNight = w.plots[0].moisture;
  endDay(w);
  const afterNight = w.plots[0].moisture;
  const unwatered = w.plots[3].moisture; // same moment: after endDay, never watered
  const morningAfter = w.plots[0].moisture; // nothing touches moisture between endDay and the next action
  console.log(
    '  moisture plot0: after pour ' + beforeNight.toFixed(1) + ' -> after endDay ' + afterNight.toFixed(1) +
      ' -> next morning ' + morningAfter.toFixed(1) + '; unwatered plot3 after endDay ' + unwatered.toFixed(1) +
      '; radish age after night 1 = ' + w.plots[0].age,
  );
  check(afterNight === morningAfter && afterNight > 0, 'moisture survives the night (>0 next morning)', 'moisture ' + afterNight.toFixed(1));
  check(afterNight > unwatered, 'watered soil still holds more than unwatered soil next morning', afterNight.toFixed(1) + ' vs ' + unwatered.toFixed(1));
  check(w.plots[0].age === 1, 'overnight moisture feeds growth (radish age 0 -> 1)', 'age=' + w.plots[0].age);
}

// ---- Point 1d: a dry plant is visible as dry (wilt flag + dry soil) ----
{
  const w = createWorld(7);
  w.seedSel = 'lettuce';
  w.tool = 'plant';
  plantAt(w, 11);
  // Never water it: two thirsty night-ends must wilt, then wither.
  let wiltSeen = null;
  for (let d = 1; d <= 5; d += 1) {
    endDay(w);
    if (w.plots[11].plant && w.plots[11].wilt > 0 && wiltSeen === null) {
      wiltSeen = { day: w.day, moisture: w.plots[11].moisture, wilt: w.plots[11].wilt };
    }
    if (!w.plots[11].plant) break;
  }
  console.log('  unwatered lettuce@11: wilt seen = ' + JSON.stringify(wiltSeen) + ', died=' + w.stats.died);
  check(wiltSeen !== null && wiltSeen.moisture < 34, 'dry plant shows dry: wilt>0 while soil is dry (<34 = soilDry)', JSON.stringify(wiltSeen));
}

// ---- Point 2a: no-action run, 14 days ----
{
  const w = createWorld(7);
  let threw = null;
  try {
    for (let d = 0; d < 14; d += 1) endDay(w);
  } catch (e) {
    threw = e;
  }
  console.log(
    '  no-action: over=' + w.over + ' day=' + w.day + ' score=' + w.score + ' coins=' + w.coins +
      ' seeds=' + JSON.stringify(w.seeds) + ' stats=' + JSON.stringify(w.stats),
  );
  check(threw === null, 'no-action run: no exception', threw ? String(threw) : 'clean');
  check(w.over === true && w.day === 15, 'no-action run: reaches the end screen (day 15, over)', 'day=' + w.day + ' over=' + w.over);
  check(w.score === 0 && w.coins === 0, 'no-action run: final score 0, nothing earned', 'score=' + w.score);
  check(w.seeds.radish === 6 && w.seeds.lettuce === 5 && w.seeds.tomato === 4, 'no-action run: base seeds never spent', JSON.stringify(w.seeds));
  const w2 = createWorld(8);
  check(w2.day === 1 && !w2.over, 'replay works (R = a fresh season)', 'fresh world day=' + w2.day);
}

// ---- Point 2b: worst-player fuzz — random clicks, 14 days, fixed seed ----
{
  const rng = createRng(99);
  const w = createWorld(7);
  const ids = ['radish', 'lettuce', 'tomato'];
  let threw = null;
  let actions = 0;
  let minSeeds = 99;
  let minCan = 99;
  try {
    for (let d = 1; d <= 14; d += 1) {
      for (let k = 0; k < 40; k += 1) {
        const plot = rng.int(0, 11);
        if (rng.next() < 0.5) {
          w.tool = 'plant';
          w.seedSel = ids[rng.int(0, 2)];
        } else {
          w.tool = 'water';
        }
        clickPlot(w, plot);
        actions += 1;
        minSeeds = Math.min(minSeeds, w.seeds.radish, w.seeds.lettuce, w.seeds.tomato);
        minCan = Math.min(minCan, w.can);
      }
      endDay(w);
    }
  } catch (e) {
    threw = e;
  }
  console.log(
    '  fuzz: actions=' + actions + ' over=' + w.over + ' day=' + w.day + ' score=' + w.score + ' coins=' + w.coins +
      ' minSeeds=' + minSeeds + ' minCan=' + minCan + ' stats=' + JSON.stringify(w.stats),
  );
  check(threw === null, 'fuzz: no exception over 560 random clicks', threw ? String(threw) : 'clean');
  check(w.over === true && w.day === 15, 'fuzz: day always advances, game ends (no soft-lock)', 'day=' + w.day + ' over=' + w.over);
  check(minSeeds >= 0 && minCan >= 0, 'fuzz: seeds and cans never go negative', 'minSeeds=' + minSeeds + ' minCan=' + minCan);
  check(Number.isFinite(w.score) && Number.isFinite(w.coins), 'fuzz: final score/coins are finite numbers', 'score=' + w.score + ' coins=' + w.coins);
}

console.log(failures === 0 ? 'ALL SIM TESTS PASS' : 'SIM TESTS FAILED: ' + failures + ' failure(s)');
process.exitCode = failures === 0 ? 0 : 1;

// TASK: ROOTFLOW — the signature mechanic. Plots sit on a slope; channels
// link each plot to its right neighbour and its down-slope neighbour. Water
// above a plot's hold line seeps along the channels toward drier plots, so
// where you pour matters for the whole terrace. Moisture left at nightfall
// is still there at dawn: the soil remembers.

const FLOW_HOLD = 55;      // moisture a plot keeps before it starts to share
const FLOW_RATE = 0.30;    // share of the gradient moved per pass
const FLOW_PASSES = 3;

/** Downstream neighbours of plot i: right (same row) and down-slope (next row, same col). */
function flowNeighbours(world, i) {
  const out = [];
  const col = i % GRID_COLS;
  const row = Math.floor(i / GRID_COLS);
  if (col < GRID_COLS - 1) out.push(i + 1);
  if (row < GRID_ROWS - 1) out.push(i + GRID_COLS);
  return out;
}

/** One equilibration sweep over the whole terrace. Returns total water moved. */
function flowPass(world) {
  let moved = 0;
  for (let i = 0; i < world.plots.length; i += 1) {
    const p = world.plots[i];
    if (p.moisture <= FLOW_HOLD) continue;
    const ns = flowNeighbours(world, i);
    for (let j = 0; j < ns.length; j += 1) {
      const q = world.plots[ns[j]];
      const grad = p.moisture - q.moisture;
      if (grad <= 0) continue;
      const share = Math.min(p.moisture - FLOW_HOLD, grad * FLOW_RATE / ns.length);
      if (share <= 0) continue;
      p.moisture -= share;
      q.moisture += share;
      moved += share;
      world.flowFx.push({ from: i, to: ns[j], t: 0, strength: clamp(share / 12, 0.25, 1) });
      if (world.flowFx.length > 28) world.flowFx.splice(0, world.flowFx.length - 28);
    }
  }
  return moved;
}

function flowSettle(world) {
  for (let k = 0; k < FLOW_PASSES; k += 1) flowPass(world);
}

// TASK: draw the terraced garden — plots, channels, ROOTFLOW streams,
// crops at three growth stages, moisture/fertility meters, the gardener.

function drawBackground(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, COLORS.skyTop);
  g.addColorStop(0.55, COLORS.skyBottom);
  g.addColorStop(0.551, COLORS.hillFar);
  g.addColorStop(0.75, COLORS.hillNear);
  g.addColorStop(1, COLORS.terrace);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Sun / weather glyph in the sky strip above the panel.
  const w = weatherOf(world);
  ctx.fillStyle = w === 'cloud' || w === 'rain' ? '#c8cfd2' : '#f7c948';
  ctx.beginPath(); ctx.arc(918, 90, 12, 0, Math.PI * 2); ctx.fill();
  if (w === 'cloud' || w === 'rain') {
    ctx.fillStyle = '#e8edef';
    ctx.beginPath(); ctx.arc(908, 91, 9, 0, Math.PI * 2); ctx.arc(922, 88, 11, 0, Math.PI * 2); ctx.arc(934, 92, 8, 0, Math.PI * 2); ctx.fill();
  }
  if (w === 'rain') {
    ctx.strokeStyle = COLORS.waterDeep; ctx.lineWidth = 2;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath(); ctx.moveTo(902 + i * 9, 102); ctx.lineTo(899 + i * 9, 110); ctx.stroke();
    }
  }
  if (w === 'dry') {
    drawText(ctx, 'DRY', 918, 90, 8, '#8a5a12', 'center', '800');
  }
}

/** The channel polyline between two linked plots (shared by channels + flow). */
function flowPath(from, to) {
  const a = plotXY(from);
  const b = plotXY(to);
  if (to === from + 1) {
    return [[a.x + PLOT_W - 2, a.y + PLOT_H / 2], [b.x + 2, b.y + PLOT_H / 2]];
  }
  const midY = a.y + PLOT_H + PLOT_GAP_Y / 2;
  return [
    [a.x + PLOT_W - 18, a.y + PLOT_H + 2],
    [a.x + PLOT_W - 18, midY],
    [b.x + PLOT_W - 18, midY],
    [b.x + PLOT_W - 18, b.y - 2],
  ];
}

function drawChannels(ctx, world) {
  ctx.strokeStyle = COLORS.channel;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 0; i < world.plots.length; i += 1) {
    const ns = flowNeighbours(world, i);
    for (let j = 0; j < ns.length; j += 1) {
      const path = flowPath(i, ns[j]);
      ctx.beginPath();
      ctx.moveTo(path[0][0], path[0][1]);
      for (let k = 1; k < path.length; k += 1) ctx.lineTo(path[k][0], path[k][1]);
      ctx.stroke();
    }
  }
}

function drawFlowFx(ctx, world) {
  for (let i = 0; i < world.flowFx.length; i += 1) {
    const fx = world.flowFx[i];
    const path = flowPath(fx.from, fx.to);
    // Arc-length parameterise the channel, then draw only the slug's span.
    const lens = [0];
    let total = 0;
    for (let k = 1; k < path.length; k += 1) {
      total += Math.hypot(path[k][0] - path[k - 1][0], path[k][1] - path[k - 1][1]);
      lens.push(total);
    }
    function pointAt(d) {
      d = clamp(d, 0, total);
      let k = 1;
      while (k < lens.length - 1 && lens[k] < d) k += 1;
      const seg = lens[k] - lens[k - 1] || 1;
      const t = (d - lens[k - 1]) / seg;
      return [lerp(path[k - 1][0], path[k][0], t), lerp(path[k - 1][1], path[k][1], t)];
    }
    const head = fx.t * total;
    const tail = Math.max(0, head - total * 0.38);
    // Fading trail along the whole channel + the bright slug travelling it.
    ctx.strokeStyle = 'rgba(47,183,201,' + (0.45 * (1 - fx.t * 0.6)).toFixed(3) + ')';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(path[0][0], path[0][1]);
    for (let k = 1; k < path.length; k += 1) ctx.lineTo(path[k][0], path[k][1]);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(47,183,201,0.9)';
    ctx.lineWidth = 3 + fx.strength * 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    const steps = 8;
    for (let s = 0; s <= steps; s += 1) {
      const pt = pointAt(lerp(tail, head, s / steps));
      if (s === 0) ctx.moveTo(pt[0], pt[1]); else ctx.lineTo(pt[0], pt[1]);
    }
    ctx.stroke();
    const hp = pointAt(head);
    ctx.fillStyle = '#dff8fc';
    ctx.beginPath(); ctx.arc(hp[0], hp[1], 2.2, 0, Math.PI * 2); ctx.fill();
  }
}

function drawLeaf(ctx, x, y, s, color, flip) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, 7 * s, 3.4 * s, flip ? -0.6 : 0.6, 0, Math.PI * 2);
  ctx.fill();
}

function drawPlant(ctx, world, i) {
  const p = world.plots[i];
  if (!p.plant) return;
  const def = PLANTS[p.plant];
  const xy = plotXY(i);
  const cx = xy.x + PLOT_W / 2;
  const base = xy.y + PLOT_H - 16;
  const stage = isMature(world, i) ? 2 : p.age === 0 ? 0 : 1;
  const sway = Math.sin(world.time * 1.7 + i * 1.3) * (stage === 0 ? 0.6 : 1.6);
  const wiltK = p.wilt > 0 ? 0.72 : 1;
  ctx.save();
  ctx.translate(cx + sway * 0.4, base);
  ctx.scale(1.8, 1.8 * wiltK);
  if (p.plant === 'radish') {
    drawLeaf(ctx, -7, -12, 1, def.leaf, false);
    drawLeaf(ctx, 7, -13, 1, def.leaf, true);
    drawLeaf(ctx, 0, -17, 1.1, def.leaf, false);
    if (stage >= 1) {
      ctx.fillStyle = stage === 2 ? def.fruit : '#e9d8c8';
      ctx.beginPath(); ctx.ellipse(0, -3, stage === 2 ? 9 : 6, stage === 2 ? 11 : 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.ellipse(0, stage === 2 ? 4 : 1, 5, 4, 0, 0, Math.PI * 2); ctx.fill();
    }
  } else if (p.plant === 'lettuce') {
    const s = stage === 0 ? 0.55 : stage === 1 ? 0.95 : 1.3;
    for (let k = 0; k < 6; k += 1) {
      const a = (k / 6) * Math.PI * 2 + 0.4;
      drawLeaf(ctx, Math.cos(a) * 10 * s, -6 + Math.sin(a) * 3 * s, s, k % 2 ? def.leaf : '#8fce62', a > 0);
    }
    ctx.fillStyle = stage === 2 ? '#cdeeb0' : def.leaf;
    ctx.beginPath(); ctx.arc(0, -7, 7 * s, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.strokeStyle = def.leaf; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(2, -22, sway, stage === 0 ? -14 : -30); ctx.stroke();
    drawLeaf(ctx, -8, -14, 0.9, def.leaf, false);
    drawLeaf(ctx, 9, -20, 0.9, def.leaf, true);
    if (stage >= 1) drawLeaf(ctx, 0, -27, 1, def.leaf, false);
    if (stage === 2) {
      const fruits = [[-9, -12], [8, -18], [0, -24]];
      for (let k = 0; k < fruits.length; k += 1) {
        ctx.fillStyle = def.fruit;
        ctx.beginPath(); ctx.arc(fruits[k][0], fruits[k][1], 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.beginPath(); ctx.arc(fruits[k][0] - 1.8, fruits[k][1] - 1.8, 1.8, 0, Math.PI * 2); ctx.fill();
      }
    } else if (stage === 1) {
      ctx.fillStyle = '#9db35c';
      ctx.beginPath(); ctx.arc(-7, -13, 3.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
  if (isMature(world, i)) {
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath(); ctx.arc(cx + PLOT_W / 2 - 14, xy.y + 13, 6, 0, Math.PI * 2); ctx.fill();
    drawText(ctx, '!', cx + PLOT_W / 2 - 14, xy.y + 13.5, 10, '#5c3d05', 'center', '900');
  }
}

function drawPlot(ctx, world, i, pointer) {
  const p = world.plots[i];
  const xy = plotXY(i);
  ctx.fillStyle = soilColor(p.moisture);
  rr(ctx, xy.x, xy.y, PLOT_W, PLOT_H, 8); ctx.fill();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.13)'; ctx.lineWidth = 2;
  for (let r = 1; r <= 3; r += 1) {
    ctx.beginPath(); ctx.moveTo(xy.x + 10, xy.y + r * 24); ctx.lineTo(xy.x + PLOT_W - 10, xy.y + r * 24); ctx.stroke();
  }
  drawPlant(ctx, world, i);
  // Moisture bar (blue) + fertility bar (green) at the plot's foot.
  const bw = PLOT_W - 20;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(ctx, xy.x + 10, xy.y + PLOT_H - 12, bw, 5, 2); ctx.fill();
  ctx.fillStyle = COLORS.water; rr(ctx, xy.x + 10, xy.y + PLOT_H - 12, bw * p.moisture / 100, 5, 2); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(ctx, xy.x + 10, xy.y + PLOT_H - 5, bw, 3, 1); ctx.fill();
  ctx.fillStyle = '#7ec850'; rr(ctx, xy.x + 10, xy.y + PLOT_H - 5, bw * p.fertility / 100, 3, 1); ctx.fill();
  // Selection / hover frame.
  const hover = pointer.x >= xy.x && pointer.x <= xy.x + PLOT_W && pointer.y >= xy.y && pointer.y <= xy.y + PLOT_H;
  if (i === world.selPlot || hover) {
    ctx.strokeStyle = i === world.selPlot ? COLORS.gold : 'rgba(255,247,224,0.8)';
    ctx.lineWidth = i === world.selPlot ? 3 : 2;
    rr(ctx, xy.x - 2, xy.y - 2, PLOT_W + 4, PLOT_H + 4, 9); ctx.stroke();
  }
  if (p.plant && p.wilt > 0) drawText(ctx, 'thirsty!', xy.x + PLOT_W / 2, xy.y + 13, 11, '#ffd9d2', 'center', '800');
}

function drawGardener(ctx, world) {
  const xy = plotXY(world.gardenerAt);
  const x = Math.max(15, xy.x - 16);
  const y = xy.y + PLOT_H - 8;
  const bob = Math.sin(world.time * 2.2) * 1.2;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.3, 1.3);
  ctx.translate(-x, -y);
  // Legs + body (overalls) + head + straw hat.
  ctx.fillStyle = '#33526e';
  ctx.fillRect(x - 6, y - 16 + bob, 5, 14); ctx.fillRect(x + 2, y - 16 + bob, 5, 14);
  ctx.fillStyle = '#3f6d4e'; rr(ctx, x - 9, y - 34 + bob, 19, 20, 5); ctx.fill();
  ctx.fillStyle = '#e8b98a'; ctx.beginPath(); ctx.arc(x, y - 41 + bob, 7.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c95a'; ctx.beginPath(); ctx.ellipse(x, y - 46 + bob, 12, 3.6, 0, 0, Math.PI * 2); ctx.fill();
  // Watering can in hand when the water tool is armed.
  if (world.tool === 'water') {
    ctx.fillStyle = COLORS.waterDeep;
    rr(ctx, x + 9, y - 30 + bob, 13, 10, 3); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + 22, y - 27 + bob); ctx.lineTo(x + 30, y - 20 + bob); ctx.lineTo(x + 22, y - 22 + bob); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function drawTerraces(ctx) {
  const right = GARDEN_X + (GRID_ROWS - 1) * ROW_STEP_X + GRID_COLS * (PLOT_W + PLOT_GAP_X) - PLOT_GAP_X + 14;
  for (let r = 0; r < GRID_ROWS; r += 1) {
    const y = GARDEN_Y + r * (PLOT_H + PLOT_GAP_Y) + PLOT_H - 6;
    ctx.fillStyle = COLORS.terrace;
    rr(ctx, GARDEN_X - 14, y, right - GARDEN_X + 14, 18, 5); ctx.fill();
    ctx.fillStyle = COLORS.terraceEdge;
    ctx.fillRect(GARDEN_X - 14, y + 13, right - GARDEN_X + 14, 5);
  }
}

function drawGarden(ctx, world, pointer) {
  drawBackground(ctx, world);
  drawTerraces(ctx);
  drawChannels(ctx, world);
  for (let i = 0; i < world.plots.length; i += 1) drawPlot(ctx, world, i, pointer);
  drawFlowFx(ctx, world);
  drawGardener(ctx, world);
}

// TASK: HUD — top bar (day, season, coins, can), the 14-day season
// calendar, and the side panel (seed cards, water tool, basket, END DAY).

function weatherGlyph(w) {
  return { sun: 'SUN', cloud: 'CLD', dry: 'DRY', rain: 'RAN' }[w] || w;
}

function drawTopBar(ctx, world) {
  ctx.fillStyle = 'rgba(24,38,20,0.88)';
  ctx.fillRect(0, 0, VIEW_W, 44);
  drawText(ctx, 'RAINROOT', 16, 22, 18, '#ffe9a8', 'left', '900');
  drawText(ctx, 'THE LIVING GARDEN', 126, 22, 10, '#bcd8a8', 'left', '700');
  drawText(ctx, 'DAY ' + Math.min(world.day, SEASON_DAYS) + ' / ' + SEASON_DAYS, 300, 22, 15, '#fff7e0', 'left', '800');
  drawText(ctx, seasonOf(world).toUpperCase(), 392, 22, 12, world.day < SEASON_SHIFT_DAY ? '#a8e08a' : '#ffc46b', 'left', '800');
  drawText(ctx, weatherName(weatherOf(world)), 470, 22, 12, '#cfe8f5', 'left', '700');
  // Watering can charges.
  for (let i = 0; i < CAN_PER_DAY; i += 1) {
    ctx.fillStyle = i < world.can ? COLORS.water : 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    const x = 580 + i * 18;
    ctx.moveTo(x, 12); ctx.quadraticCurveTo(x + 7, 24, x, 31); ctx.quadraticCurveTo(x - 7, 24, x, 12); ctx.fill();
  }
  drawText(ctx, 'COINS ' + world.coins, 690, 22, 14, COLORS.gold, 'left', '800');
  drawText(ctx, 'SCORE ' + world.score, 800, 22, 14, '#fff7e0', 'left', '800');
}

function drawCalendar(ctx, world) {
  const y = 52;
  const w = (VIEW_W - 32) / SEASON_DAYS;
  for (let d = 1; d <= SEASON_DAYS; d += 1) {
    const x = 16 + (d - 1) * w;
    const past = d < world.day;
    const now = d === world.day && !world.over;
    ctx.fillStyle = d < SEASON_SHIFT_DAY ? (past ? '#5c7a4a' : '#7fae62') : (past ? '#8a6a34' : '#d8a84e');
    rr(ctx, x + 1, y, w - 2, 26, 4); ctx.fill();
    if (now) { ctx.strokeStyle = COLORS.gold; ctx.lineWidth = 2.5; rr(ctx, x + 1, y, w - 2, 26, 4); ctx.stroke(); }
    drawText(ctx, '' + d, x + w / 2, y + 8, 10, '#16240f', 'center', '800');
    drawText(ctx, weatherGlyph(WEATHERS[d - 1]), x + w / 2, y + 19, 7.5, '#16240f', 'center', '700');
  }
  if (world.day <= SEASON_DAYS) {
    drawText(ctx, 'season shift', 16 + (SEASON_SHIFT_DAY - 1) * w + w / 2, y + 36, 9, '#5c4712', 'center', '700');
  }
}

const SEED_CARD_Y = 108;
const SEED_CARD_H = 74;

function seedCardRect(k) {
  return { x: PANEL_X, y: SEED_CARD_Y + k * (SEED_CARD_H + 10), w: PANEL_W, h: SEED_CARD_H };
}

function drawSeedGlyph(ctx, id, x, y, s) {
  const def = PLANTS[id];
  if (id === 'radish') {
    drawLeaf(ctx, x - 6 * s, y - 8 * s, s, def.leaf, false);
    drawLeaf(ctx, x + 6 * s, y - 8 * s, s, def.leaf, true);
    ctx.fillStyle = def.fruit; ctx.beginPath(); ctx.ellipse(x, y + 4 * s, 7 * s, 9 * s, 0, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'lettuce') {
    for (let k = 0; k < 5; k += 1) {
      const a = (k / 5) * Math.PI * 2;
      drawLeaf(ctx, x + Math.cos(a) * 7 * s, y + Math.sin(a) * 3 * s, s, def.leaf, a > 0);
    }
    ctx.fillStyle = '#cdeeb0'; ctx.beginPath(); ctx.arc(x, y, 5 * s, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.strokeStyle = def.leaf; ctx.lineWidth = 2.4 * s;
    ctx.beginPath(); ctx.moveTo(x, y + 10 * s); ctx.lineTo(x, y - 8 * s); ctx.stroke();
    ctx.fillStyle = def.fruit;
    ctx.beginPath(); ctx.arc(x - 5 * s, y + 1 * s, 4.6 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 5 * s, y - 4 * s, 4.6 * s, 0, Math.PI * 2); ctx.fill();
  }
}

function drawPanel(ctx, world) {
  ctx.fillStyle = COLORS.panel;
  rr(ctx, PANEL_X - 8, 96, PANEL_W + 16, 428, 10); ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge; ctx.lineWidth = 2;
  rr(ctx, PANEL_X - 8, 96, PANEL_W + 16, 428, 10); ctx.stroke();
  drawText(ctx, 'SEEDS — click, then click a plot', PANEL_X + 4, 100 + 2, 10.5, '#cfe5bd', 'left', '700');
  for (let k = 0; k < PLANT_ORDER.length; k += 1) {
    const id = PLANT_ORDER[k];
    const def = PLANTS[id];
    const r = seedCardRect(k);
    const sel = world.tool === 'plant' && world.seedSel === id;
    ctx.fillStyle = sel ? '#476b3d' : '#38522f';
    rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    if (sel) { ctx.strokeStyle = COLORS.gold; ctx.lineWidth = 2.5; rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.stroke(); }
    drawSeedGlyph(ctx, id, r.x + 30, r.y + 34, 1.15);
    drawText(ctx, def.name.toUpperCase(), r.x + 58, r.y + 18, 14, '#fff7e0', 'left', '900');
    drawText(ctx, def.days + ' days · drinks ' + def.need + ' · ' + def.value + ' coins', r.x + 58, r.y + 37, 10.5, '#cfe5bd', 'left', '600');
    drawText(ctx, 'seeds × ' + world.seeds[id], r.x + 58, r.y + 55, 10.5, world.seeds[id] > 0 ? '#ffe9a8' : '#e08a7a', 'left', '700');
    drawText(ctx, 'in basket × ' + world.basket[id], r.x + r.w - 8, r.y + 18, 10.5, '#ffe9a8', 'right', '700');
  }
  // Water tool button.
  const wy = SEED_CARD_Y + 3 * (SEED_CARD_H + 10) + 2;
  ctx.fillStyle = world.tool === 'water' ? '#1d6d80' : '#2c4f63';
  rr(ctx, PANEL_X, wy, PANEL_W, 44, 8); ctx.fill();
  if (world.tool === 'water') { ctx.strokeStyle = COLORS.water; ctx.lineWidth = 2.5; rr(ctx, PANEL_X, wy, PANEL_W, 44, 8); ctx.stroke(); }
  drawText(ctx, 'WATER A PLOT  (W)', PANEL_X + PANEL_W / 2, wy + 15, 13, '#dff8fc', 'center', '900');
  drawText(ctx, 'ROOTFLOW carries it downhill', PANEL_X + PANEL_W / 2, wy + 32, 10, '#a8d8e8', 'center', '600');
  // End day button.
  const ey = wy + 56;
  ctx.fillStyle = '#8a5a12';
  rr(ctx, PANEL_X, ey, PANEL_W, 48, 8); ctx.fill();
  ctx.strokeStyle = COLORS.gold; ctx.lineWidth = 2; rr(ctx, PANEL_X, ey, PANEL_W, 48, 8); ctx.stroke();
  drawText(ctx, world.over ? 'SEASON OVER' : 'END DAY  (Enter)', PANEL_X + PANEL_W / 2, ey + 24, 15, '#fff3cf', 'center', '900');
  return { waterY: wy, endY: ey };
}

function drawHud(ctx, world) {
  drawTopBar(ctx, world);
  drawCalendar(ctx, world);
  return drawPanel(ctx, world);
}

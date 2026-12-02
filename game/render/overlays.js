// TASK: overlays — day/season banner, floating popups, help line, end screen.

function drawOverlays(ctx, world) {
  // Floating harvest/thirst popups.
  for (let i = 0; i < world.popups.length; i += 1) {
    const p = world.popups[i];
    const a = clamp(1.3 - p.t / 1.4, 0, 1);
    ctx.globalAlpha = a;
    drawText(ctx, p.text, p.x, p.y, 13, p.color, 'center', '900');
    ctx.globalAlpha = 1;
  }
  // Help line.
  drawText(ctx, 'Click a ripe plant to harvest · dry soil at nightfall = thirsty · two thirsty nights = withered',
    24, VIEW_H - 10, 10.5, 'rgba(28,44,22,0.75)', 'left', '600');
  // Banner (day change / season shift / complete).
  if (world.banner) {
    const b = world.banner;
    const a = b.t < 0.3 ? b.t / 0.3 : b.t > 2.2 ? clamp((2.6 - b.t) / 0.4, 0, 1) : 1;
    ctx.globalAlpha = a * 0.92;
    ctx.fillStyle = '#1d331b';
    rr(ctx, VIEW_W / 2 - 240, 196, 480, 96, 12); ctx.fill();
    ctx.globalAlpha = a;
    drawText(ctx, b.title, VIEW_W / 2, 232, 30, '#ffe9a8', 'center', '900');
    drawText(ctx, b.sub, VIEW_W / 2, 266, 13, '#cfe5bd', 'center', '600');
    ctx.globalAlpha = 1;
  }
  // Season-complete summary.
  if (world.over) {
    ctx.fillStyle = 'rgba(16,28,14,0.82)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    drawText(ctx, 'RAINROOT — SEASON COMPLETE', VIEW_W / 2, 168, 30, '#ffe9a8', 'center', '900');
    drawText(ctx, 'Score ' + world.score + ' · Coins ' + world.coins, VIEW_W / 2, 214, 19, '#fff7e0', 'center', '800');
    drawText(ctx,
      'Planted ' + world.stats.planted + ' · Harvested ' + world.stats.harvested +
      ' · Withered ' + world.stats.died + ' · Watered ' + world.stats.watered,
      VIEW_W / 2, 250, 14, '#cfe5bd', 'center', '600');
    drawText(ctx,
      'Basket: Radish × ' + world.basket.radish + ' · Lettuce × ' + world.basket.lettuce + ' · Tomato × ' + world.basket.tomato,
      VIEW_W / 2, 280, 14, '#cfe5bd', 'center', '600');
    drawText(ctx, 'Press R for a new season', VIEW_W / 2, 330, 13, '#a8d8e8', 'center', '700');
  }
}

// TASK: mouse + keyboard state for the garden (click queue consumed by main).

function createPointer(canvas) {
  const p = { x: 0, y: 0, clicks: [], keys: [] };
  function toGame(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (canvas.width / r.width),
      y: (e.clientY - r.top) * (canvas.height / r.height),
    };
  }
  canvas.addEventListener('pointermove', function (e) {
    const g = toGame(e); p.x = g.x; p.y = g.y;
  });
  canvas.addEventListener('pointerdown', function (e) {
    const g = toGame(e); p.x = g.x; p.y = g.y; p.clicks.push({ x: g.x, y: g.y });
  });
  window.addEventListener('keydown', function (e) {
    p.keys.push(e.key);
    if (e.key === ' ' || e.key.startsWith('Arrow')) e.preventDefault();
  });
  return p;
}

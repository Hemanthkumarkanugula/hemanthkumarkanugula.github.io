// Each arrow follows the same fixed curve. Its shoulders and tail follow
// the curve too, so it stays on the ribbon through both tight bends.
(() => {
  const track = document.getElementById('devops-track');
  const length = track.getTotalLength();
  const under = document.getElementById('underpass');
  const over = document.getElementById('overpass');
  const arrows = [...document.querySelectorAll('.current-arrow')].map((group, i) => ({
    group, parts: [...group.children], phase: i ? .431 : .147,
    gradient: document.getElementById(i ? 'wake-b' : 'wake-a')
  }));
  // Sample once in SVG coordinates. Neither scroll nor resizing changes this route.
  const count = 640;
  const samples = Array.from({length: count}, (_, i) => track.getPointAtLength(i * length / count));
  samples.forEach((p, i) => {
    const prev = samples[(i + count - 1) % count], next = samples[(i + 1) % count];
    const dx = next.x - prev.x, dy = next.y - prev.y, size = Math.hypot(dx, dy);
    p.nx = -dy / size;
    p.ny = dx / size;
  });
  function at(distance, offset = 0) {
    const t = (distance + length) % length * count / length;
    const k = Math.floor(t), f = t - k;
    const a = samples[k], b = samples[(k + 1) % count];
    return [
      (a.x + f*(b.x-a.x) + offset*(a.nx + f*(b.nx-a.nx))).toFixed(1),
      (a.y + f*(b.y-a.y) + offset*(a.ny + f*(b.ny-a.ny))).toFixed(1)
    ];
  }
  function drawArrow({group, parts, phase, gradient}, lap) {
    const d = ((lap + phase) % 1) * length;
    // Switch layers on the outside bends, away from the crossing.
    const layer = d < length / 2 ? under : over;
    if (group.parentNode !== layer) layer.append(group);
    const tip = at(d), trail = at(d - 390), neck = at(d - 136);
    // Keep the two wings symmetrical even on the outside of each turn.
    const angle = Math.atan2(tip[1] - neck[1], tip[0] - neck[0]);
    const c = Math.cos(angle), s = Math.sin(angle);
    const wing = side => [
      (tip[0] - 166*c - side*100*s).toFixed(1),
      (tip[1] - 166*s + side*100*c).toFixed(1)
    ];
    const join = side => at(d - 136, side * 60);
    const head = 'M' + tip + 'L' + wing(1) + 'L' + join(1);
    const back = 'L' + join(-1) + 'L' + wing(-1) + 'Z';
    parts[0].setAttribute('d', head + back);
    let tail = '';
    for (let i = 1; i <= 10; i++) tail += 'L' + at(d - 136 - i*26, 60);
    for (let i = 10; i > 0; i--) tail += 'L' + at(d - 136 - i*26, -60);
    parts[1].setAttribute('d', head + tail + back);
    parts[2].setAttribute('d', 'M' + wing(-1) + 'L' + tip + 'L' + [tip[0]-25*c,tip[1]-25*s] + 'Z');
    gradient.setAttribute('x1', trail[0]);
    gradient.setAttribute('y1', trail[1]);
    gradient.setAttribute('x2', tip[0]);
    gradient.setAttribute('y2', tip[1]);
  }
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let request, last = 0, lap = 0;
  function paint() { arrows.forEach(arrow => drawArrow(arrow, lap)); }
  function advance(now) {
    if (last) lap = (lap + Math.min(100, now - last) / 32000) % 1;
    last = now;
    paint();
    request = requestAnimationFrame(advance);
  }
  function sync() {
    cancelAnimationFrame(request);
    last = 0;
    if (motion.matches) lap = 0;
    paint();
    if (!document.hidden && !motion.matches) request = requestAnimationFrame(advance);
  }
  motion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  sync();
})();

/**
 * SkyDisorder golf — the ground from above: the texture under the 3D view, a sharp close-up of the green, and the little map.
 *
 * Everything is painted in metres with y up, from the shapes GolfCourse made, for any window of the hole.
 */
const GolfMap = (() => {
  const SUN = { x: 0.55, y: 0.62 };                                  // where shadows fall: away from the player and to the right
  let grain = null;
  const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  /** A tile of grass: soft light and dark spots that fit together at the edges. */
  function grass() {
    if (grain) return grain;
    const n = 256, x = (grain = sheet(n, n)).getContext('2d'), img = x.createImageData(n, n), v = new Float32Array(n * n), rnd = GolfCourse.dice(5);
    for (const [cells, much] of [[8, 0.3], [32, 0.4], [128, 0.75]]) {
      const g = Float32Array.from({ length: cells * cells }, () => rnd() * 2 - 1), size = n / cells;
      for (let j = 0; j < n; j++) { const b = Math.floor(j / size), fy = j / size - b, b1 = (b + 1) % cells; for (let i = 0; i < n; i++) { const a = Math.floor(i / size), fx = i / size - a, a1 = (a + 1) % cells; v[j * n + i] += much * ((g[b * cells + a] * (1 - fx) + g[b * cells + a1] * fx) * (1 - fy) + (g[b1 * cells + a] * (1 - fx) + g[b1 * cells + a1] * fx) * fy); } }
    }
    for (let i = 0; i < v.length; i++) { const k = v[i], o = i * 4; img.data[o] = img.data[o + 1] = img.data[o + 2] = k > 0 ? 255 : 0; img.data[o + 3] = Math.min(255, Math.abs(k) * (k > 0 ? 90 : 120)); }
    x.putImageData(img, 0, 0); return grain;
  }

  const path = (c, points) => { c.beginPath(); for (const [x, y] of points) c.lineTo(x, y); c.closePath(); };
  const paths = (c, shapes) => { c.beginPath(); for (const s of shapes) { s.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); } };
  /** A canvas whose drawing units are the metres of box { x, y, w, h }. */
  function window_(box, wide, high) { const canvas = sheet(wide, high), c = canvas.getContext('2d'); c.setTransform(wide / box.w, 0, 0, -high / box.h, -box.x * wide / box.w, (box.y + box.h) * high / box.h); return { canvas, c }; }
  const whole = (hole) => { const g = hole.grid; return { x: g.x0, y: g.y0, w: (g.cols - 1) * g.cell, h: (g.rows - 1) * g.cell }; };
  /** The point at s metres along the hole and d metres to the right of its middle. */
  const off = (hole, s, d) => { const p = hole.along(s), a = hole.headingAt(p.y); return [p.x + d * Math.cos(a), p.y - d * Math.sin(a)]; };

  // ── what each world mows, tiles or scribbles into its fairway (the fairway is already the clip) ──
  const checks = (c, hole, long, light) => { for (let i = 0, s = hole.from; s < hole.metres; s += long, i++) for (const side of [-1, 1]) if ((i + (side > 0)) % 2) { c.fillStyle = light; path(c, [off(hole, s, 0), off(hole, s, side * 26), off(hole, s + long, side * 26), off(hole, s + long, 0)]); c.fill(); } };
  const bands = (c, hole, long, light) => { c.fillStyle = light; for (let s = hole.from; s < hole.metres; s += long * 2) { path(c, [off(hole, s, -26), off(hole, s, 26), off(hole, s + long, 26), off(hole, s + long, -26)]); c.fill(); } };
  const lines = (c, hole, color, wide, step, across) => { c.strokeStyle = color; c.lineWidth = wide; for (let s = hole.from; s < hole.metres; s += step) { c.beginPath(); c.moveTo(...off(hole, s, -26)); c.lineTo(...off(hole, s, 26)); c.stroke(); } for (let d = -24; d <= 24; d += across) { c.beginPath(); for (let s = hole.from; s < hole.metres; s += 6) c.lineTo(...off(hole, s, d)); c.stroke(); } };
  const FAIRWAY = {
    1: (c, h, st) => checks(c, h, 11, st.fairway[1]),
    2: (c, h, st) => { bands(c, h, 8, st.fairway[1]); lines(c, h, 'rgba(255,255,255,.16)', 0.25, 4, 4); },                              // floor tiles
    3: (c, h, st) => { checks(c, h, 13, st.fairway[1]); c.strokeStyle = 'rgba(255,240,150,.55)'; c.lineWidth = 0.7; c.setLineDash([6, 7]); c.beginPath(); for (let s = h.from; s < h.metres; s += 5) c.lineTo(...off(h, s, 0)); c.stroke(); c.setLineDash([]); },      // a road, more or less
    4: (c, h, st) => { bands(c, h, 9, st.fairway[1]); const r = GolfCourse.dice(h.metres); for (let i = 0; i < 150; i++) { const [x, y] = off(h, h.from + r() * h.metres, (r() - 0.5) * 44); c.fillStyle = ['#ff5fb0', '#ffe066', '#6ab7ff', '#fff'][i % 4]; c.globalAlpha = 0.5; c.beginPath(); c.arc(x, y, 0.35 + r() * 0.5, 0, 7); c.fill(); } c.globalAlpha = 1; },
    5: (c, h, st) => { checks(c, h, 12, st.fairway[1]); lines(c, h, 'rgba(210,235,255,.2)', 0.22, 6, 6); },                            // graph paper
    6: (c, h, st) => { bands(c, h, 10, st.fairway[1]); const r = GolfCourse.dice(h.metres); c.strokeStyle = 'rgba(120,255,240,.42)'; c.lineWidth = 0.4; for (let i = 0; i < 46; i++) { let s = h.from + r() * (h.metres - h.from), d = (r() - 0.5) * 36; c.beginPath(); c.moveTo(...off(h, s, d)); for (let k = 0; k < 4; k++) { if (k % 2) d += (r() - 0.5) * 16; else s += 5 + r() * 12; c.lineTo(...off(h, s, d)); } c.stroke(); const [x, y] = off(h, s, d); c.beginPath(); c.arc(x, y, 0.8, 0, 7); c.stroke(); } },      // circuits
    7: (c, h, st) => checks(c, h, 14, st.fairway[1]),
    8: (c, h, st) => { bands(c, h, 7, st.fairway[1]); bands(c, h, 0.5, 'rgba(255,215,110,.12)'); },
  };

  /**
   * Paint a window of the hole. box: { x, y, w, h } in metres; wide × high in pixels.
   * shade: paint the hills in light and dark (for flat pictures); trees: as spots, seen from above; plain: no shadows on the ground
   */
  function paint(hole, box, wide, high, { shade = false, trees = false, plain = false } = {}) {
    const { canvas, c } = window_(box, wide, high), st = hole.style, x0 = box.x - 2, y0 = box.y - 2, x1 = box.x + box.w + 2, y1 = box.y + box.h + 2, near = (o, r) => o.x + r > x0 && o.x - r < x1 && o.y + r > y0 && o.y - r < y1;
    const strew = (metres, much) => { c.save(); c.globalAlpha = much; const k = metres / 256; c.scale(k, k); c.fillStyle = c.createPattern(grass(), 'repeat'); c.fillRect(x0 / k, y0 / k, (x1 - x0) / k, (y1 - y0) / k); c.restore(); };
    const s0 = 0, s1 = hole.metres + 40, fairway = hole.fairwayShape();
    c.lineJoin = 'round';

    c.fillStyle = st.rough[0]; c.fillRect(x0, y0, x1 - x0, y1 - y0); strew(110, 0.55); strew(23, 0.5); strew(5, 0.4);
    { // out of bounds: darker, behind a dashed white line
      const left = [], right = []; for (let s = -22; s <= s1 + 1; s += 7) { left.push(off(hole, s, -hole.limit)); right.push(off(hole, s, hole.limit)); }
      const field = left.concat(right.slice().reverse()); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); field.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = 'rgba(12,8,34,.34)'; c.fill('evenodd');
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 0.55; c.setLineDash([3.2, 3.2]); path(c, field); c.stroke(); c.setLineDash([]);
    }
    // the first cut, the fairway, the tee
    c.strokeStyle = st.rough[1]; c.lineWidth = 9; c.globalAlpha = 0.55; path(c, fairway); c.stroke(); c.strokeStyle = st.fairway[1]; c.lineWidth = 4; c.globalAlpha = 0.6; c.stroke(); c.globalAlpha = 1;
    c.save(); path(c, fairway); c.clip(); c.fillStyle = st.fairway[0]; c.fillRect(x0, y0, x1 - x0, y1 - y0); (FAIRWAY[hole.world] || FAIRWAY[1])(c, hole, st); strew(26, 0.35); strew(4, 0.3); c.restore();
    if (y0 < 8) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-5.1, -6.3, 10.6, 12); c.fillStyle = st.fairway[0]; c.fillRect(-4.8, -5.8, 9.6, 11.6); c.fillStyle = st.fairway[1]; for (let i = -5.8; i < 5; i += 2.9) c.fillRect(-4.8, i, 9.6, 1.45); for (const x of [-2.7, 2.7]) for (const [r, d, color] of [[0.15, 0.06, 'rgba(0,0,0,.35)'], [0.12, 0, '#ffd23e'], [0.05, -0.03, '#fff6c8']]) { c.fillStyle = color; c.beginPath(); c.arc(x + d, 1.3 + d, r, 0, 7); c.fill(); } }

    // the green: collar, two-tone stripes along the line of play
    const g = hole.green, into = hole.headingAt(g.y);
    c.fillStyle = st.fairway[0]; path(c, hole.outline(g, 2.6)); c.fill(); c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 0.5; c.stroke();
    c.save(); path(c, hole.outline(g)); c.clip(); c.fillStyle = st.green[0]; c.fillRect(g.x - 40, g.y - 40, 80, 80); c.save(); c.translate(g.x, g.y); c.rotate(-into); c.fillStyle = st.green[1]; for (let i = -24; i < 24; i += 3) c.fillRect(i, -26, 1.5, 52); c.globalAlpha = 0.35; for (let i = -24; i < 24; i += 6) c.fillRect(-26, i, 52, 3); c.restore(); strew(1.6, 0.16); c.restore();
    path(c, hole.outline(g)); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 0.25; c.stroke();

    for (const b of hole.bunkers) if (near(b, b.big + 3)) {
      const edge = hole.outline(b); c.fillStyle = st.rough[1]; path(c, hole.outline(b, 0.7)); c.fill(); c.fillStyle = st.bunker[0]; path(c, edge); c.fill();
      c.save(); c.clip(); strew(2.2, 0.4); c.strokeStyle = st.bunker[1]; c.lineWidth = 0.16; for (let i = -b.big; i < b.big; i += 0.75) { c.beginPath(); c.ellipse(b.x + i * 0.35, b.y - b.big * 0.7, Math.abs(i) + b.big, Math.abs(i) + b.big * 0.8, 0, 0, 7); c.stroke(); }
      c.lineWidth = 2.6; c.strokeStyle = 'rgba(40,22,30,.42)'; path(c, edge.map(([x, y]) => [x - SUN.x * 1.3, y - SUN.y * 1.3])); c.stroke(); c.restore();                                     // the near lip throws a shadow into the sand
    }
    for (const q of hole.pools) {
      const shapes = q.shape(x0 - 6, x1 + 6); c.strokeStyle = 'rgba(20,14,30,.35)'; c.lineWidth = 2.4; paths(c, shapes); c.stroke(); c.fillStyle = st.pool[0]; c.fill('evenodd');
      c.save(); c.clip('evenodd'); c.lineWidth = 9; c.strokeStyle = st.pool[1]; c.globalAlpha = 0.25; c.fillStyle = st.pool[1]; c.fill('evenodd'); c.globalAlpha = 0.9; c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke(); c.lineWidth = 0.35; c.globalAlpha = 0.35; for (const d of [3.2, 5.6]) { c.lineWidth = d * 2; c.strokeStyle = 'rgba(255,255,255,.18)'; c.stroke(); } c.restore();
    }
    if (!plain) for (const t of hole.trees.concat(hole.scenery)) { const reach = t.h * 0.42; if (!near(t, reach + t.r)) continue; c.save(); c.translate(t.x + SUN.x * reach * 0.75, t.y + SUN.y * reach * 0.75); c.rotate(Math.atan2(SUN.y, SUN.x)); c.fillStyle = 'rgba(14,8,40,.2)'; for (const k of [1, 0.78]) { c.beginPath(); c.ellipse(0, 0, reach * k + t.r * 0.4, t.r * 0.8 * k, 0, 0, 7); c.fill(); } c.restore(); }
    if (shade) c.drawImage(relief(hole), hole.grid.x0, hole.grid.y0, (hole.grid.cols - 1) * 2, (hole.grid.rows - 1) * 2);
    if (trees) for (const t of hole.scenery.concat(hole.trees)) { const top = GolfArt.TOPS[t.art]; if (!top || !near(t, t.r)) continue; c.fillStyle = 'rgba(20,10,40,.5)'; c.beginPath(); c.arc(t.x + 0.7, t.y - 0.9, t.r * 1.05, 0, 7); c.fill(); c.fillStyle = top; c.beginPath(); c.arc(t.x, t.y, t.r * 0.92, 0, 7); c.fill(); }
    c.setTransform(1, 0, 0, 1, 0, 0); return canvas;
  }

  /** Light and dark for the hills, one pixel for each grid point; its first row is the lowest y. */
  function relief(hole) {
    const { cols, rows, GX, GY } = hole.grid, out = sheet(cols, rows), x = out.getContext('2d'), img = x.createImageData(cols, rows);
    for (let i = 0; i < GX.length; i++) { const k = Math.max(-1, Math.min(1, (GX[i] * SUN.x + GY[i] * SUN.y) * 2.6)), o = i * 4; img.data[o] = img.data[o + 1] = img.data[o + 2] = k > 0 ? 255 : 0; img.data[o + 3] = Math.abs(k) * (k > 0 ? 95 : 130); }
    x.putImageData(img, 0, 0); return out;
  }

  /** What is where, as colours for the 3D view: red = water, green = sand, blue = short grass. */
  function kinds(hole, box, wide, high) {
    const { canvas, c } = window_(box, wide, high); c.fillStyle = '#000'; c.fillRect(box.x, box.y, box.w, box.h);
    c.fillStyle = '#00f'; path(c, hole.fairwayShape()); c.fill(); path(c, hole.outline(hole.green, 2.6)); c.fill(); c.fillRect(-4.8, -5.8, 9.6, 11.6);
    c.fillStyle = '#0f0'; for (const b of hole.bunkers) { path(c, hole.outline(b)); c.fill(); }
    c.fillStyle = '#f00'; for (const q of hole.pools) { paths(c, q.shape(box.x - 6, box.x + box.w + 6)); c.fill('evenodd'); }
    return canvas;
  }

  return { paint, kinds, relief, grass, whole, off, SUN };
})();

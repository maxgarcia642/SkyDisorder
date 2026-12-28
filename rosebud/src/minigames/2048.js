// SkyDisorder — Fractional Token Merger: two small pieces of dirt make one larger piece of dirt.

const HIERARCHY_2048 = [
  '', 'Dirt', 'Parcel', 'Plot', 'Acre',
  'Tract', 'Estate', 'Holding', 'Syndicate', 'Fiefdom', 'Token'
];
const TILES_2048 = { 2: '#eee4da', 4: '#ecdcb8', 8: '#f2b179', 16: '#f59563', 32: '#f67c5f', 64: '#f65e3b', 128: '#edcf72', 256: '#7bd38a', 512: '#5ab7e8' };

function buildTwentyForty(ctx) {
  return openCabinet(ctx, { id: 'twentyforty', most: 40, par: (s) => 3.6 * s ** 1.44, how: 'Push equal tiles together. Arrow keys, or swipe with the mouse or a finger.' }, (g) => {
    const S = 43, X0 = CAB.W / 2 - 2 * S, Y0 = 30; let tiles = [], best = 2, slide = 1, down = null;
    const at = (r, c) => tiles.find(t => !t.gone && t.r === r && t.c === c), level = (v) => Math.log2(v);
    const add = () => { const free = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (!at(r, c)) free.push([r, c]); if (!free.length) return; const [r, c] = pickRandom(free), v = Math.random() < 0.85 ? 2 : 4; tiles.push({ v, r, c, fr: r, fc: c, pop: 0 }); if (v > best) best = v; };
    const stuck = () => { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const t = at(r, c); if (!t) return false; if ((c < 3 && at(r, c + 1)?.v === t.v) || (r < 3 && at(r + 1, c)?.v === t.v)) return false; } return true; };
    const push = (dr, dc) => {
      tiles = tiles.filter(t => !t.gone); for (const t of tiles) { t.fr = t.r; t.fc = t.c; t.met = false; } let moved = false;
      for (let line = 0; line < 4; line++) {
        const cells = [0, 1, 2, 3].map(i => { const k = dr + dc > 0 ? 3 - i : i; return dc ? [line, k] : [k, line]; }); let to = 0, last = null;
        for (const [r, c] of cells) {
          const t = at(r, c); if (!t) continue;
          if (last && last.v === t.v && !last.met) { t.r = last.r; t.c = last.c; t.gone = true; last.v *= 2; last.met = true; last.pop = 0; moved = true; g.add(last.v); if (last.v > best) { best = last.v; if (best >= 16) g.word(HIERARCHY_2048[Math.min(10, level(best))], X0 + last.c * S + S / 2, Y0 + last.r * S, '#fff1ad'); } g.spark(X0 + last.c * S + S / 2, Y0 + last.r * S + S / 2, TILES_2048[last.v] || '#fff', 5); }
          else { const [nr, nc] = cells[to++]; if (nr !== t.r || nc !== t.c) moved = true; t.r = nr; t.c = nc; last = t; }
        }
      }
      if (!moved) return; slide = 0; add(); g.sound(tiles.some(t => t.met) ? 'hit' : 'tick'); if (stuck()) g.end('GRIDLOCK', g.raw >= 50);
    };
    const swipe = (dx, dy) => { if (Math.abs(dx) > Math.abs(dy)) push(0, Math.sign(dx)); else push(Math.sign(dy), 0); };
    add(); add();
    return {
      status: () => `largest: ${HIERARCHY_2048[Math.min(10, level(best))]}`, key(name) { const d = { left: [0, -1], right: [0, 1], up: [-1, 0], down: [1, 0] }[name]; if (d) push(...d); },
      tap(x, y) { down = [x, y]; }, hover(x, y) { if (down && Math.hypot(x - down[0], y - down[1]) > 16) { swipe(x - down[0], y - down[1]); down = null; } },
      lift(x, y) { if (!down) return; const dx = x - down[0], dy = y - down[1]; if (Math.hypot(dx, dy) > 8) swipe(dx, dy); else swipe(x - CAB.W / 2, y - (Y0 + 2 * S)); down = null; },
      step(dt) { slide = Math.min(1, slide + dt * 11); for (const t of tiles) t.pop = Math.min(1, t.pop + dt * 8); },
      draw() {
        rect(0, 0, CAB.W, CAB.H, '#1a1409'); rect(X0 - 4, Y0 - 4, 4 * S + 8, 4 * S + 8, '#4d4232', 6); for (let i = 0; i < 16; i++) rect(X0 + (i % 4) * S + 2, Y0 + (i >> 2) * S + 2, S - 4, S - 4, 'rgba(255,255,255,.07)', 4);
        for (const t of tiles) {
          if (t.gone && slide >= 1) continue; const k = slide * (2 - slide), x = X0 + (t.fc + (t.c - t.fc) * k) * S + S / 2, y = Y0 + (t.fr + (t.r - t.fr) * k) * S + S / 2, z = t.met ? 1 + Math.sin(t.pop * Math.PI) * 0.14 : 0.5 + 0.5 * t.pop, s = (S - 4) * z;
          rect(x - s / 2, y - s / 2, s, s, edgeOf(TILES_2048[t.v] || '#c084f5'), 4); small(String(t.v), x, y + 0.5, t.v > 99 ? 22 : 27, t.v > 4 && t.v < 128 && !st.settings.contrast ? '#fff' : '#4a3f33', 'center');
        }
        HIERARCHY_2048.slice(1, 9).forEach((name, i) => { const mine = 2 ** (i + 1) <= best; small(name, 4, 196 - i * 19, 16, mine ? '#fff1ad' : '#7c6d50'); });                      // the longest of them ends just before the board
      },
    };
  });
}

/**
 * SkyDisorder golf — the courses: 34 designed holes in 8 worlds, and as many bonus holes as anyone can stand.
 *
 * A row in HOLES says what a hole is like (length, bends, water, drop); the ground around it grows from a seed.
 * The ball and the picture both read the shapes made here, so what looks like sand is sand.
 * Metres. The tee is at 0,0 and the hole runs up the y axis; x is to the right, z is height.
 */
const GolfCourse = (() => {
  const CELL = 2, SIDE = 78, BEFORE = 44, BEHIND = 64;                       // ground grid, and how far it goes on around the hole
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), lerp = (a, b, k) => a + (b - a) * k;
  const smooth = (a, b, v) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };

  // [name, metres, bends in degrees, water, height of the green over the tee, bunkers at the green, bunkers on the way, extras]
  const HOLES = {
    1: [['Extra Crispy', 300, [14], [], -3, 1, 0], ['The Drip Tray', 125, [], ['front'], -3, 1, 0], ['The Long Drive-Thru', 440, [-16, 14], ['right'], 2, 1, 1]],
    2: [['Aisle of No Return', 330, [0], [], 0, 2, 1], ['Price Check', 455, [20, -12], ['pond'], 3, 2, 1], ['Ten Items or Fewer', 140, [], ['left'], 1, 2, 0], ['Clopening Shift', 345, [-22], ['pond'], -3, 2, 1]],
    3: [['Signature Required', 470, [18, 16], ['creek'], 2, 2, 1], ['Left With Neighbor', 340, [-28], ['left'], 0, 2, 1], ['Porch Drop', 135, [], ['front'], -10, 2, 0, { drop: [0.1, 0.55] }], ['Attempted Delivery', 360, [20], ['creek'], 4, 2, 1]],
    4: [['New Logo, Same Swamp', 345, [18], ['pond', 'pond'], 0, 2, 1], ['Brand Guidelines', 330, [-12], ['right'], 3, 3, 2, { narrow: 3 }], ['The Offsite', 480, [-22, 18], ['pond'], 5, 2, 2], ['Final_FINAL_v7', 150, [], ['front'], 2, 3, 0]],
    5: [['Circle Back', 475, [26, 22], ['left'], 0, 2, 2], ['Parking Lot', 350, [-10], [], 2, 3, 3], ['Two Arrows, One Matrix', 360, [24], ['creek'], -3, 3, 1], ['Dry Erase', 155, [], ['left'], 3, 4, 0]],
    6: [['Hallucination Valley', 355, [-20], ['creek'], 0, 3, 1], ['Infinite Scroll', 505, [14, -20], ['pond', 'right'], 4, 3, 2], ['Black Box', 340, [28], ['right'], -2, 3, 1], ['Prompt Injection', 160, [], ['front'], -3, 3, 0], ['Recommended For Thee', 375, [-18], ['pond'], 3, 3, 2]],
    7: [['Dune Diligence', 490, [20, -24], ['pond'], 6, 3, 3], ['Term Sheet Canyon', 365, [-24], ['creek'], -8, 3, 1], ['The Down Round', 370, [12], ['right'], -13, 3, 2], ['Exploding Offer', 165, [], ['front'], 3, 4, 0], ['Dry Powder', 500, [-16, 22], [], 4, 4, 4]],
    8: [['Quiet Period', 370, [16], ['left'], 2, 3, 2], ['The Roadshow', 510, [-22, 24], ['creek', 'pond'], 3, 3, 2], ['Clawback Creek', 375, [-18], ['creek'], 2, 4, 1], ['Vesting Cliff', 385, [18], ['right'], -14, 3, 2, { drop: [0.5, 0.62] }], ['The Exit', 170, [], ['island'], -5, 2, 0]],
  };
  const BONUS = ['Scope Creep', 'Mandatory Fun', 'Unpaid Overtime', 'Stretch Goal', 'Phase Two', 'The Extension', 'Further Learnings', 'Per My Last Hole'];
  const DIFFICULTY = [0, 1, 1.2, 1.35, 1.6, 1.9, 2.1, 2.35, 2.65];

  /**
   * How a world looks and what stands around in it. trees: [picture, radius, height] let a ball through, slowly;
   * rocks throw it back; bushes are only there to be looked at.
   */
  const STYLES = {
    1: { water: 'HOT GREASE', sand: 'SALT SPILL', hills: 2.6, trees: [['fries', 3.1, 12], ['cup', 2.4, 8.5]], rocks: [['nugget', 1.5, 2.2]], bush: 'onion', landmark: 'bucket', sky: 'assets/course-bg-2-2.webp',
      fairway: ['#a9c640', '#97b635'], rough: ['#71842a', '#5c6e20'], green: ['#cbe562', '#bcd852'], bunker: ['#fbf6e8', '#d8cdb0'], pool: ['#c8741f', '#7d3d0b'], fog: '#ffb066', sun: '#fff0c8' },
    2: { water: 'FLOOR WAX', sand: 'SPILLED RICE', hills: 2.2, trees: [['shelf', 2.8, 9], ['lamp', 2.2, 12]], rocks: [['carts', 1.6, 2]], bush: 'basket', landmark: 'sale', sky: 'assets/course-bg-1-2.webp',
      fairway: ['#5cc46a', '#4bb35c'], rough: ['#2d7d52', '#226643'], green: ['#8fe98a', '#7edb7c'], bunker: ['#fff7e2', '#ddcfaa'], pool: ['#a6e2f5', '#5aa9d6'], fog: '#bfe6fb', sun: '#ffffff' },
    3: { water: 'MOTOR OIL', sand: 'PACKING PEANUTS', hills: 3, trees: [['boxes', 2.6, 10], ['lamp', 2.2, 12]], rocks: [['crate', 1.5, 2.2]], bush: 'cone', landmark: 'drone', sky: 'assets/course-background.webp',
      fairway: ['#58b878', '#49a76a'], rough: ['#2f6a5a', '#26564b'], green: ['#8de0a0', '#7cd291'], bunker: ['#f8e4ec', '#d6b8c8'], pool: ['#3a2f55', '#171226'], fog: '#aebcf6', sun: '#fff4e2' },
    4: { water: 'WET PAINT', sand: 'GLITTER', hills: 3.2, trees: [['paint', 3, 10], ['balloon', 2.6, 13]], rocks: [['swatch', 1.5, 2.2]], bush: 'sticker', landmark: 'newsign', sky: 'assets/course-background.webp',
      fairway: ['#6fdcae', '#5dcb9c'], rough: ['#a04c8c', '#883d77'], green: ['#a8f5cf', '#95eac0'], bunker: ['#ffe28a', '#d9ab3e'], pool: ['#ff4fa0', '#c01e6e'], fog: '#ffbfe0', sun: '#fff0fa' },
    5: { water: 'BLUE INK', sand: 'ERASER DUST', hills: 3.4, trees: [['marker', 2, 12], ['easel', 2.6, 9]], rocks: [['eraser', 1.6, 1.8]], bush: 'note', landmark: 'board', sky: 'assets/course-bg-3-2.webp', night: true,
      fairway: ['#4aa88c', '#3e987d'], rough: ['#24445e', '#1d384e'], green: ['#86dcc0', '#76ceb1'], bunker: ['#dfe6ef', '#aab4c4'], pool: ['#2453c9', '#122a72'], fog: '#33506e', sun: '#cfe4ff' },
    6: { water: 'COOLANT', sand: 'TOKEN DUST', hills: 3.4, trees: [['rack', 2.4, 10], ['candle', 1.9, 9]], rocks: [['orb', 1.4, 2.4]], bush: 'rune', landmark: 'eye', sky: 'assets/course-bg-3.webp', night: true,
      fairway: ['#2fb39a', '#27a28a'], rough: ['#2b3672', '#232c60'], green: ['#6ff0cf', '#5fe2c0'], bunker: ['#e7c8ff', '#b48be0'], pool: ['#2ff0ff', '#0d8fc4'], fog: '#5a3f9c', sun: '#e2d4ff' },
    7: { water: 'OASIS', sand: 'DUNES', hills: 4.6, trees: [['palm', 3.2, 12], ['cactus', 1.8, 7]], rocks: [['chest', 1.5, 1.9]], bush: 'skull', landmark: 'pyramid', sky: 'assets/course-bg-2.webp',
      fairway: ['#8cc24a', '#7cb23e'], rough: ['#c79a4a', '#b3873c'], green: ['#b5e86a', '#a5da5a'], bunker: ['#ffe7a8', '#e2bd6a'], pool: ['#35c3c1', '#127a8c'], fog: '#ffb45e', sun: '#fff1bd' },
    8: { water: 'CHAMPAGNE', sand: 'SHREDDED CONTRACTS', hills: 4, trees: [['cypress', 2.1, 13], ['chute', 3.4, 12]], rocks: [['bust', 1.3, 2.8]], bush: 'hedge', landmark: 'bell', sky: 'assets/course-bg-2-2.webp',
      fairway: ['#5fae5a', '#519d4d'], rough: ['#3d5a45', '#334c3a'], green: ['#9be089', '#8bd279'], bunker: ['#fdfaf0', '#cfc6ae'], pool: ['#f0c95a', '#b98a22'], fog: '#c98aa0', sun: '#ffe9c4' },
  };

  // ── chance, always the same one for the same seed ─────────────────────────────────────────
  function dice(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /** Smooth 2D noise, -1 … 1. From simplex-noise.js by Jonas Wagner (MIT, see THIRD_PARTY_NOTICES.md), shortened. */
  function noise(rnd) {
    const F2 = 0.5 * (Math.sqrt(3) - 1), G2 = (3 - Math.sqrt(3)) / 6, GX = [1, -1, 1, -1, 1, -1, 1, -1, 0, 0, 0, 0], GY = [1, 1, -1, -1, 0, 0, 0, 0, 1, -1, 1, -1];
    const perm = new Uint8Array(512); for (let i = 0; i < 256; i++) perm[i] = i;
    for (let i = 0; i < 255; i++) { const r = i + Math.floor(rnd() * (256 - i)); [perm[i], perm[r]] = [perm[r], perm[i]]; } for (let i = 256; i < 512; i++) perm[i] = perm[i - 256];
    const corner = (gi, x, y) => { let t = 0.5 - x * x - y * y; if (t < 0) return 0; t *= t; return t * t * (GX[gi % 12] * x + GY[gi % 12] * y); };
    return (x, y) => {
      const s = (x + y) * F2, i = Math.floor(x + s), j = Math.floor(y + s), t = (i + j) * G2, x0 = x - i + t, y0 = y - j + t, i1 = x0 > y0 ? 1 : 0, j1 = 1 - i1, ii = i & 255, jj = j & 255;
      return 70 * (corner(perm[ii + perm[jj]], x0, y0) + corner(perm[ii + i1 + perm[jj + j1]], x0 - i1 + G2, y0 - j1 + G2) + corner(perm[ii + 1 + perm[jj + 1]], x0 - 1 + 2 * G2, y0 - 1 + 2 * G2));
    };
  }

  // ── shapes ───────────────────────────────────────────────────────────────────────────────
  /** A wobbly ellipse: greens, bunkers and ponds. */
  function blob(x, y, rx, ry, turn, rnd, wobble = 0.1) { return { x, y, rx, ry, turn, wobble, p: rnd() * 6.28, q: rnd() * 6.28, cos: Math.cos(turn), sin: Math.sin(turn), big: Math.max(rx, ry) * (1 + wobble * 1.6) }; }
  const edge = (b, a) => 1 + b.wobble * Math.cos(2 * a + b.p) + b.wobble * 0.6 * Math.cos(3 * a + b.q);
  /** 0 in the middle of a blob, 1 on its edge, more outside. */
  function within(b, x, y) {
    const dx = x - b.x, dy = y - b.y, far = b.big * 3 + 24; if (dx > far || dx < -far || dy > far || dy < -far) return 99;
    const u = (dx * b.cos + dy * b.sin) / b.rx, v = (dy * b.cos - dx * b.sin) / b.ry; return Math.sqrt(u * u + v * v) / edge(b, Math.atan2(v, u));
  }
  /** Metres from the edge of a blob, less than 0 inside. Near enough for grass. */
  const outside = (b, x, y) => (within(b, x, y) - 1) * Math.min(b.rx, b.ry);
  function outline(b, grow = 0, n = 56) {
    const out = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, r = edge(b, a), u = Math.cos(a) * (r * b.rx + grow), v = Math.sin(a) * (r * b.ry + grow); out.push([b.x + u * b.cos - v * b.sin, b.y + u * b.sin + v * b.cos]); }
    return out;
  }

  /** The row for a hole: designed ones first, then bonus holes made up from the seed. par: from the world's list. */
  function plan(world, number, par) {
    const row = HOLES[world] && HOLES[world][number - 1]; if (row) return { name: row[0], metres: row[1], bends: row[2], water: row[3], rise: row[4], greenSand: row[5], waySand: row[6], ...(row[7] || {}) };
    const r = dice(world * 7919 + number * 104729), one = (list) => list[Math.floor(r() * list.length)], bend = () => (r() < 0.5 ? -1 : 1) * (10 + r() * 16);
    return { name: BONUS[(world * 3 + number) % BONUS.length], bonus: true, metres: Math.round(par === 3 ? 120 + r() * 50 : par === 5 ? 440 + r() * 65 : 300 + r() * 75), bends: par === 3 ? [] : par === 5 ? [bend(), bend()] : [bend()],
      water: [one(par === 3 ? ['front', 'left', 'right'] : ['pond', 'left', 'right', 'creek', 'creek'])], rise: Math.round(r() * 12 - 7), greenSand: 1 + Math.floor(r() * 3), waySand: par === 3 ? 0 : 1 + Math.floor(r() * 2) };
  }

  /**
   * Build a hole. number: 1 …; par: 3, 4 or 5; day: any number, moves the pin.
   * → everything GolfFlight needs, plus the shapes and lists that GolfMap and GolfView draw.
   */
  function build(world, number, par, day = 0) {
    for (let t = 0; ; t++) { const hole = grow(world, number, par, day, t, t > 14); if (hole) return hole; }
  }

  function grow(world, number, par, day, attempt, anyway) {
    const p = plan(world, number, par), style = STYLES[world] || STYLES[1], hard = DIFFICULTY[world] || 1, rnd = dice(world * 1009 + number * 9176 + attempt * 77777), n = noise(rnd), L = p.metres, short = par === 3;

    // The middle of the fairway: straight off the tee, then bending. Tables by y, one entry a metre.
    const ys = Math.ceil(L + BEHIND + BEFORE) + 2, cx = new Float32Array(ys), tan = new Float32Array(ys), at = new Float32Array(ys);
    const bends = p.bends.map((deg, i) => ({ y: L * (p.bends.length === 1 ? 0.6 : i ? 0.72 : 0.42), tan: Math.tan(deg * Math.PI / 180) }));
    for (let i = 1; i < ys; i++) { const y = i - BEFORE; let k = 0; for (const b of bends) k += b.tan * smooth(b.y - 38, b.y + 38, y); tan[i] = k; if (y > 0) { cx[i] = cx[i - 1] + (k + tan[i - 1]) / 2; at[i] = at[i - 1] + Math.hypot(1, (k + tan[i - 1]) / 2); } else at[i] = y; }
    const look = (table, y) => { const f = clamp(y + BEFORE, 0, ys - 1.001), i = f | 0; return table[i] + (table[i + 1] - table[i]) * (f - i); };
    /** Metres to the side of the middle line (right is +), and metres along it. */
    const sideOf = (x, y) => { const k = look(tan, y); return (x - look(cx, y)) / Math.sqrt(1 + k * k); }, alongOf = (y) => look(at, y);
    let gy = 0; while (alongOf(gy) < L && gy < ys - BEFORE - 2) gy++;
    const along = (s) => { let lo = -BEFORE, hi = ys - BEFORE - 2; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (alongOf(m) < s) lo = m; else hi = m; } return { x: look(cx, hi), y: hi }; };

    // Green, pin and bunkers.
    const R = clamp((short ? 14.5 : 13) - hard * 1.1 + rnd() * 2.5, 9.5, 16), gx = look(cx, gy), green = blob(gx, gy, R * (1 + rnd() * 0.25), R, rnd() * 3.14, rnd, 0.09), into = Math.atan(look(tan, gy));
    const spot = (angle, away) => { const a = into + angle; return [gx + Math.sin(a) * away, gy + Math.cos(a) * away]; };          // angle 0 = behind the green, seen from the fairway
    const bunkers = [], free = (x, y, r) => bunkers.every(b => Math.hypot(b.x - x, b.y - y) > b.big + r + 2);
    const corners = [2.2, -2.2, 1.25, -1.25, 0.25, 2.65, -0.35].map(a => a + rnd() * 0.3 - 0.15); if (rnd() < 0.5) corners.reverse();
    for (let i = 0; i < p.greenSand; i++) { const r = 3.6 + rnd() * 2, long = r * (1.2 + rnd() * 0.5), a = corners[i % corners.length], [x, y] = spot(a, R * 1.18 + r + 1.5); if (free(x, y, long)) bunkers.push(blob(x, y, long, r, -(into + a), rnd, 0.14)); }

    // Fairway width by metres along the hole; 0 where there is none.
    const wide = clamp(23.5 - hard * 2.4 - (p.narrow || 0), 14, 22), from = short ? L - R - 26 : 24 + rnd() * 16, sway = rnd() * 99, drive = short ? 0 : Math.min(250, L * 0.62);
    const halfWidth = (s) => {
      if (s < from || s > L + 2) return 0;
      const w = short ? 9.5 : lerp(wide + 3.2 * n(s / 55, sway), 11, smooth(L - 62, L - R - 4, s)), k = clamp((s - from) / 16, 0, 1); return w * Math.sqrt(1 - (1 - k) * (1 - k));
    };
    for (let i = 0; i < p.waySand; i++) {
      const s = (i % 2 ? drive - 48 : drive + 4) + rnd() * 22 + (i > 1 ? 120 * (i - 1) : 0); if (s > L - 45) continue;
      const side = (i + attempt + number) % 2 ? 1 : -1, r = 4 + rnd() * 2.5, long = r * (1.4 + rnd() * 0.6), c = along(s), d = side * (halfWidth(s) + r * 0.35 - 1), a = Math.atan(look(tan, c.y)), x = c.x + d * Math.cos(a), y = c.y - d * Math.sin(a);
      if (free(x, y, long)) bunkers.push(blob(x, y, r, long, -a, rnd, 0.16));
    }

    // Water. gap(x, y): metres to dry land's edge, less than 0 in the water.
    const pools = [], away = (b) => within(b, gx, gy) > 1.6 && bunkers.every(q => outside(b, q.x, q.y) > q.big + 1);
    const pond = (b, more = {}) => pools.push({ kind: 'pond', gap: (x, y) => outside(b, x, y), shape: () => [outline(b)], b, ...more });
    p.water.forEach((kind, i) => {
      if (kind === 'island') {
        const lake = blob(gx, gy, R + 40, R + 27, rnd() * 3.14, rnd, 0.06), land = blob(gx, gy, green.rx + 5, green.ry + 5, green.turn, () => 0, 0); Object.assign(land, { wobble: green.wobble, p: green.p, q: green.q });
        bunkers.length = 0; pools.push({ kind: 'pond', gap: (x, y) => Math.max(outside(lake, x, y), -outside(land, x, y)), shape: () => [outline(lake), outline(land).reverse()], b: lake, island: land });
      } else if (kind === 'front') {
        const s = L - R - 13 - rnd() * 6, c = along(s); for (let k = 0; k < 9; k++) { const b = blob(c.x + (rnd() - 0.5) * 16, c.y - k * 2.5, 19 + rnd() * 9, 9 + rnd() * 3.5, 0.2 - rnd() * 0.4, rnd, 0.12); if (away(b)) { pond(b); break; } }
      } else if (kind === 'pond') {
        for (let k = 0; k < 24; k++) {
          const s = i ? lerp(L * 0.3, L * 0.5, rnd()) : lerp(L - 95, L - 26, rnd()), side = (rnd() < 0.5) === (i % 2 === 0) ? 1 : -1, r = 9 + rnd() * 6, c = along(s), d = side * (halfWidth(s) + r * 0.55), b = blob(c.x + d, c.y, r, r * (1.1 + rnd() * 0.7), rnd() * 0.6 - 0.3, rnd, 0.12);
          if (away(b) && Math.hypot(b.x, b.y) > 60 && pools.every(q => !q.b || Math.hypot(q.b.x - b.x, q.b.y - b.y) > q.b.big + b.big)) { pond(b); break; }
        }
      } else if (kind === 'creek') {
        const c = along(par === 5 ? L - 118 - rnd() * 22 : L - 48 - rnd() * 16), slant = (rnd() - 0.5) * 0.5, w = 3.6 + rnd() * 1.6, ph = rnd() * 6, mid = (x) => c.y + (x - c.x) * slant + 3.4 * Math.sin((x - c.x) / 15 + ph);
        pools.push({ kind: 'creek', mid, w, gap: (x, y) => Math.abs(y - mid(x)) * 0.93 - w, shape: (x0, x1) => { const up = [], down = []; for (let x = x0; x <= x1; x += 3) { up.push([x, mid(x) + w * 1.07]); down.push([x, mid(x) - w * 1.07]); } return [up.concat(down.reverse())]; } });
      } else {
        const side = kind === 'left' ? -1 : 1, s1 = short ? L * 0.25 : L * (p.rise < -7 ? 0.62 : lerp(0.2, 0.35, rnd())), s2 = short ? L + 26 : Math.min(L - 20, s1 + 170 + rnd() * 60), ph = rnd() * 6;
        const bank = (s) => { const k = clamp((s - s1) / 30, 0, 1) * clamp((s2 - s) / 30, 0, 1), inner = short ? R + 7 : halfWidth(s) + 8 - hard; return inner + 2.6 * Math.sin(s / 19 + ph) + (1 - k) * (1 - k) * 80; };
        pools.push({ kind: 'side', gap: (x, y) => { const s = alongOf(y); return bank(clamp(s, s1, s2)) + (s < s1 || s > s2 ? 60 : 0) - side * sideOf(x, y); },
          shape: () => { const a = [], b = []; for (let s = s1; s <= s2 + 0.1; s += 4) { const c = along(s), t = Math.atan(look(tan, c.y)), d = side * bank(s), e = side * 150; a.push([c.x + d * Math.cos(t), c.y - d * Math.sin(t)]); b.push([c.x + e * Math.cos(t), c.y - e * Math.sin(t)]); } return [a.concat(b.reverse())]; } });
      }
    });
    if (pools.length && bunkers.length) for (let i = bunkers.length - 1; i >= 0; i--) if (pools.some(q => outline(bunkers[i], 2, 12).some(([x, y]) => q.gap(x, y) < 1))) bunkers.splice(i, 1);
    const gapAt = (x, y) => { let g = 999; for (const q of pools) g = Math.min(g, q.gap(x, y)); return g; };

    const limit = 63, end = gy + 40;
    const surfaceAt = (x, y) => {
      if (Math.abs(x) < 4.5 && Math.abs(y) < 5.5) return 'tee';
      const g = outside(green, x, y); if (g < 0) return 'green';
      for (const b of bunkers) if (within(b, x, y) < 1) return 'sand';
      for (const q of pools) if (q.gap(x, y) < 0) return 'water';
      const d = Math.abs(sideOf(x, y)); if (d > limit || y > end || y < -22) return 'ob';
      return g < 2.6 || d < halfWidth(alongOf(y)) ? 'fairway' : 'rough';
    };
    if (!anyway) {                                                                                                  // unfair? then the next seed gets a try, before any ground is moved
      if (outline(green, 1.5, 24).some(([x, y]) => gapAt(x, y) < 0.5) || surfaceAt(0, 0) !== 'tee') return null;             // no water on the green
      if (!short) for (let s = drive - 25; s <= drive + 15; s += 8) { const c = along(s); if (surfaceAt(c.x, c.y) !== 'fairway') return null; }      // a straight drive finds grass
    }

    // The ground: hills, less of them on the fairway; pads for tee and green; dips for sand; flat water with banks.
    let lo = 0, hi = 0; for (let i = 0; i < ys; i++) { lo = Math.min(lo, cx[i]); hi = Math.max(hi, cx[i]); }
    const x0 = Math.floor((lo - SIDE) / CELL) * CELL, y0 = -BEFORE, cols = Math.ceil((hi + SIDE - x0) / CELL) + 1, rows = Math.ceil((gy + BEHIND - y0) / CELL) + 1, H = new Float32Array(cols * rows);
    const [d0, d1] = p.drop || [0.12, 0.88], hills = style.hills;
    const land = (x, y) => {
      const s = alongOf(y), d = Math.abs(sideOf(x, y)), w = Math.max(9, halfWidth(s)), open = 0.4 + 0.95 * smooth(w, w + 40, d);
      let h = p.rise * smooth(L * d0, L * d1, s) + hills * open * (0.72 * n(x / 95, y / 95) + 0.28 * n(x / 38 + 9, y / 38)) + smooth(w + 6, w + 30, d) * (1 + 0.9 * n(x / 27, y / 27 + 5));
      for (const q of pools) if (q.kind === 'creek') h -= 2.6 * (1 - smooth(0, 26, Math.abs(q.gap(x, y))));
      return h;
    };
    const teeZ = land(0, 0) + 0.5, greenZ = land(gx, gy) + 0.5 + rnd() * 0.6, tilt = 0.012 + hard * 0.0058, fall = into + Math.PI + (rnd() - 0.5) * 1.9, bump = 0.035 + hard * 0.021, tx = Math.sin(fall) * tilt, ty = Math.cos(fall) * tilt, seed = rnd() * 50;
    const pad = (x, y) => greenZ - (x - gx) * tx - (y - gy) * ty + bump * n(x / 11 + seed, y / 11);
    const dry = (x, y) => {
      let h = land(x, y); const t = Math.max(Math.abs(x) - 5, Math.abs(y) - 6); h = lerp(teeZ, h, smooth(0.5, 16, t));
      const g = outside(green, x, y); if (g < 18) h = lerp(pad(x, y), h, smooth(2.5, 18, g));
      for (const b of bunkers) { const k = within(b, x, y); if (k < 1.7) h += k < 1 ? -0.75 * (1 - k * k) : 0.28 * Math.sin((k - 1) / 0.7 * Math.PI); }
      return h;
    };
    for (const q of pools) { let low = Infinity; if (q.kind !== 'creek') { for (const [x, y] of q.shape(x0, x0 + cols * CELL)[0]) if (Math.abs(sideOf(x, y)) < 62 && y < gy + BEHIND) low = Math.min(low, dry(x, y)); q.z = low - 0.45; } }
    const levelOf = (q, x) => (q.kind === 'creek' ? dry(x, q.mid(x)) - 0.7 : q.z);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = x0 + i * CELL, y = y0 + j * CELL; let h = dry(x, y);
      for (const q of pools) { const g = q.gap(x, y); if (g < 9) { const z = levelOf(q, x); h = g < 0.6 ? z : lerp(z + 0.3, h, smooth(0.6, 9, g)); } }
      H[j * cols + i] = h;
    }
    const GX = new Float32Array(cols * rows), GY = new Float32Array(cols * rows);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const k = j * cols + i, a = i ? k - 1 : k, b = i < cols - 1 ? k + 1 : k, c = j ? k - cols : k, d = j < rows - 1 ? k + cols : k; GX[k] = (H[b] - H[a]) / ((b - a) * CELL); GY[k] = (H[d] - H[c]) / ((d - c) / cols * CELL); }
    const sample = (T, x, y) => { const u = clamp((x - x0) / CELL, 0, cols - 1.001), v = clamp((y - y0) / CELL, 0, rows - 1.001), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * cols + i; return (T[k] * (1 - f) + T[k + 1] * f) * (1 - g) + (T[k + cols] * (1 - f) + T[k + cols + 1] * f) * g; };
    let top = -Infinity; for (const h of H) if (h > top) top = h;
    const heightAt = (x, y) => sample(H, x, y), slopeAt = (x, y, out) => { out.x = sample(GX, x, y); out.y = sample(GY, x, y); return out; };

    // The pin: the flattest of a few spots well inside the green, another one every day.
    const pick = dice(world * 31 + number * 977 + day * 6151), grade = {}, pin = { x: gx, y: gy }; let best = Infinity;
    for (let i = 0; i < 9; i++) { const a = pick() * 6.28, r = R * (0.12 + pick() * 0.5), x = gx + Math.cos(a) * r, y = gy + Math.sin(a) * r; if (outside(green, x, y) > -3.2) continue; slopeAt(x, y, grade); const steep = Math.max(0.018, Math.hypot(grade.x, grade.y)) + pick() * 0.006; if (steep < best) { best = steep; pin.x = x; pin.y = y; } }
    pin.z = heightAt(pin.x, pin.y);

    // What stands around: in clumps in the rough, thicker beyond the white line.
    const trees = [], scenery = [], put = (list, [art, r, h], x, y, solid) => { const k = 0.8 + rnd() * 0.45; list.push({ x, y, z: heightAt(x, y) - 0.15, r: r * k, h: h * k, solid: !!solid, art, flip: rnd() < 0.5 }); };
    const open = (x, y, r) => { const s = alongOf(y), d = Math.abs(sideOf(x, y)); return d > (y < 70 ? 13 : halfWidth(s) + 4.5) + r && outside(green, x, y) > 8 + r && Math.hypot(x, y) > 14 + r && y > 4 && gapAt(x, y) > 1.5 && bunkers.every(b => outside(b, x, y) > 1 + r); };
    for (let i = 0; i < 1500 && trees.length < 95; i++) {
      const y = rnd() * (gy + 46), side = rnd() < 0.5 ? -1 : 1, s = alongOf(y), d = side * (halfWidth(s) + 6 + Math.pow(rnd(), 0.8) * 52), x = look(cx, y) + d, thick = 0.5 + 0.5 * n(x / 34 + 40, y / 34);
      if (Math.abs(d) > 72 || rnd() > thick * 0.85) continue;
      const kind = rnd() < 0.13 ? null : style.trees[thick + rnd() * 0.5 > 0.95 ? 0 : 1], r = kind ? kind[1] : 1.6;
      if (open(x, y, r) && trees.every(t => Math.hypot(t.x - x, t.y - y) > t.r + r + 0.6)) put(trees, kind || style.rocks[0], x, y, !kind);
    }
    for (let i = 0; i < 900 && scenery.length < 150; i++) {
      const y = -36 + rnd() * (gy + 96), side = rnd() < 0.5 ? -1 : 1, x = look(cx, y) + side * (66 + rnd() * 11), back = y > gy + 42; const px = back ? look(cx, y) + (rnd() - 0.5) * 150 : x;
      if (y < -8 && Math.abs(px) < 26) continue; if (gapAt(px, y) > 1.5) put(scenery, style.trees[rnd() < 0.7 ? 0 : 1], px, y, false);
    }
    for (let i = 0; i < 260 && scenery.length < 230; i++) { const y = 6 + rnd() * (gy + 30), d = (rnd() < 0.5 ? -1 : 1) * (halfWidth(alongOf(y)) + 3 + rnd() * 40), x = look(cx, y) + d; if (open(x, y, 0.8)) put(scenery, [style.bush, 0.75, 1.1], x, y, false); }
    { const a = (rnd() < 0.5 ? -1 : 1) * (0.35 + rnd() * 0.3), [x, y] = spot(a, R + 50); scenery.push({ x, y, z: heightAt(x, y) - 1, r: 9, h: 24, solid: false, art: style.landmark, flip: false }); }
    const treeRows = []; for (const t of trees) for (let r = Math.floor((t.y - t.r) / 8); r <= Math.floor((t.y + t.r) / 8); r++) (treeRows[r + 8] ||= []).push(t);                    // by strips of 8 m, for the ball
    const crowd = []; for (let i = 0; i < 26 && crowd.length < 15; i++) { const a = (rnd() - 0.5) * 2.9, [x, y] = spot(a, R * 1.15 + 9 + rnd() * 5); if (gapAt(x, y) > 1 && bunkers.every(b => outside(b, x, y) > 1) && trees.every(t => Math.hypot(t.x - x, t.y - y) > 2.5)) crowd.push({ x, y, z: heightAt(x, y), who: Math.floor(rnd() * 12) }); }

    return {
      world, number, par, day, name: p.name, bonus: !!p.bonus, metres: L, style, night: !!style.night, stimp: 1 + (hard - 1) * 0.12, wind: 1 + hard * 2.3, touchy: 0.9 + hard * 0.12,
      heightAt, slopeAt, surfaceAt, trees, treeRows, top: top + 0.1, treeTop: trees.reduce((m, t) => Math.max(m, t.z + t.h), 0), pin, sideOf, alongOf, along, halfWidth, limit, end, gapAt, headingAt: (y) => Math.atan(look(tan, y)),
      green, bunkers, pools, scenery, crowd, from, drive, grid: { x0, y0, cols, rows, cell: CELL, H, GX, GY },
      outline, outside, toPin: (x, y) => Math.hypot(pin.x - x, pin.y - y),
      /** The fairway as a polygon: up the left side, down the right. */
      fairwayShape() { const a = [], b = []; for (let s = from + 0.05; s <= L; s += s < from + 16 ? 1.2 : 4) { const c = along(s), t = Math.atan(look(tan, c.y)), w = halfWidth(s); a.push([c.x - w * Math.cos(t), c.y + w * Math.sin(t)]); b.push([c.x + w * Math.cos(t), c.y - w * Math.sin(t)]); } return a.concat(b.reverse()); },
    };
  }

  return { HOLES, STYLES, DIFFICULTY, build, plan, dice, noise, count: (world) => (HOLES[world] || []).length };
})();

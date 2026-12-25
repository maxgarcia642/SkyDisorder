// SkyDisorder — Synergy Reorganization: departments come down from above, and every full row is let go.

const TETRIS_DEPTS = ['SYN','OPT','VIB','HYPE','LED','GRW','SYC'];
const TETRIS_SHAPES = [['1111'], ['11', '11'], ['011', '110'], ['110', '011'], ['100', '111'], ['001', '111'], ['010', '111']];
const TETRIS_COLORS = ['#4cc9f0', '#f7d154', '#7be07b', '#f2706a', '#6f8cff', '#f59e4b', '#c084f5'];

function buildTetris(ctx) {
  return openCabinet(ctx, { id: 'tetris', most: 40, par: (s) => 22 + s * 2, how: 'Fill the rows. LEFT, RIGHT, UP turns, SPACE drops. Or click a column to drop it there; TURN is on the left.' }, (g) => {
    const COLS = 8, ROWS = 12, S = 15, X0 = 95, Y0 = 26, depts = g.skin.depts || TETRIS_DEPTS, old = loadSprite('assets/fractional_token.webp'); let grid, piece, bag = [], next = null, lines = 0, fall = 0, slide = 0, flash = null;
    /** The staff that was here before: four rows with a vacancy two wide, so that there is something to clear from the first piece on. */
    const staff = () => { const a = Math.floor(rand(0, 7)), b = (a + 3) % 7; grid = Array.from({ length: ROWS }, (_, r) => Array.from({ length: COLS }, (_, c) => { const gap = r > 9 ? a : b; return r > 7 && c !== gap && c !== gap + 1 ? 'old' : null; })); };
    const draw7 = () => { if (!bag.length) bag = [0, 1, 2, 3, 4, 5, 6].sort(() => Math.random() - 0.5); const kind = bag.pop(); return { kind, cells: TETRIS_SHAPES[kind].map(r => [...r].map(Number)), x: 0, y: 0, dept: pickRandom(depts) }; };
    const hits = (p, dx = 0, dy = 0, cells = p.cells) => cells.some((row, r) => row.some((v, c) => v && (p.x + c + dx < 0 || p.x + c + dx >= COLS || p.y + r + dy >= ROWS || grid[p.y + r + dy]?.[p.x + c + dx])));
    const enter = () => {
      piece = next || draw7(); next = draw7(); piece.x = Math.floor((COLS - piece.cells[0].length) / 2); piece.y = 0; fall = 0;
      if (hits(piece)) { staff(); g.add(-18, 155, 90); g.word('REORGANIZED', 155, 110, COL.ora); g.sound('bad'); g.shake(6); }
    };
    const move = (by) => { if (piece && !hits(piece, by)) { piece.x += by; g.sound('tick'); return true; } return false; };
    const turn = () => { if (!piece) return; const cells = piece.cells[0].map((_, c) => piece.cells.map(row => row[c]).reverse()); for (const dx of [0, -1, 1, -2, 2]) if (!hits(piece, dx, 0, cells)) { piece.cells = cells; piece.x += dx; g.sound('tick'); return; } };
    const floor = () => { let n = 0; while (!hits(piece, 0, n + 1)) n++; return n; };
    const settle = () => {
      piece.cells.forEach((row, r) => row.forEach((v, c) => { if (v && grid[piece.y + r]) grid[piece.y + r][piece.x + c] = TETRIS_COLORS[piece.kind]; })); g.add(1); g.sound('land');
      const full = grid.map((row, r) => (row.every(Boolean) ? r : -1)).filter(r => r >= 0); piece = null; if (!full.length) { enter(); return; }
      flash = { rows: full, t: 0.2 }; lines += full.length; g.add([0, 14, 34, 58, 90][full.length], 155, Y0 + full[0] * S - 6); full.forEach(r => g.spark(155, Y0 + r * S + 7, '#c8ffeb', 14, 170)); g.sound('good');
    };
    const drop = () => { if (!piece) return; piece.y += floor(); g.shake(2); settle(); }, column = (x) => { if (!piece) return; const want = clamp(Math.floor((x - X0) / S - (piece.cells[0].length - 1) / 2 + 0.01), 0, COLS - piece.cells[0].length); while (piece.x !== want && !hits(piece, Math.sign(want - piece.x))) piece.x += Math.sign(want - piece.x); };
    const onBoard = (x) => x >= X0 - 3 && x <= X0 + COLS * S + 3, cell = (x, y, color, s = S) => { if (color === 'old' && cabPicture(old, x, y, s - 1, s - 1)) return; const c = color === 'old' ? '#b08d3c' : color; rect(x + 0.5, y + 0.5, s - 1, s - 1, c, 2); X.fillStyle = 'rgba(255,255,255,.35)'; X.fillRect(x + 2, y + 2, s - 5, 2); };
    staff(); enter();
    return {
      status: () => `${lines} rows let go`,
      key(name) { if (name === 'left' || name === 'right') { move(name === 'left' ? -1 : 1); slide = -0.12; } else if (name === 'up') turn(); else if (name === 'go') drop(); },
      hover(x) { if (g.wait <= 0 && onBoard(x)) column(x); }, tap(x, y) { if (x < X0 - 3) turn(); else if (onBoard(x)) { column(x); drop(); } else if (y > 120) drop(); },
      step(dt) {
        if (flash) { if ((flash.t -= dt) <= 0) { grid = grid.filter((_, r) => !flash.rows.includes(r)); while (grid.length < ROWS) grid.unshift(Array(COLS).fill(null)); flash = null; enter(); } return; }
        const by = (g.held.right ? 1 : 0) - (g.held.left ? 1 : 0); slide += dt; if (by && slide > 0.055) { slide = 0; move(by); }
        fall += dt; if (fall < (g.held.down ? 0.04 : Math.max(0.24, 0.6 - lines * 0.02) / g.pace)) return; fall = 0; if (hits(piece, 0, 1)) settle(); else piece.y++;
      },
      draw() {
        rect(0, 0, CAB.W, CAB.H, '#0b1614'); rect(X0 - 2, Y0 - 2, COLS * S + 4, ROWS * S + 4, 'rgba(255,255,255,.04)', 2, '#2d5a4c', 1.5);
        grid.forEach((row, r) => row.forEach((v, c) => { if (v) cell(X0 + c * S, Y0 + r * S, flash && flash.rows.includes(r) ? '#ffffff' : v); }));
        if (piece) { const n = floor(); piece.cells.forEach((row, r) => row.forEach((v, c) => { if (!v) return; const x = X0 + (piece.x + c) * S, y = Y0 + (piece.y + r) * S; rect(x + 1, y + n * S + 1, S - 2, S - 2, 'rgba(0,0,0,0)', 2, 'rgba(255,255,255,.4)', 1); cell(x, y, TETRIS_COLORS[piece.kind]); })); small(piece.dept, 47, 46, 24, TETRIS_COLORS[piece.kind], 'center'); small('coming down', 47, 64, 13, '#8fb5a8', 'center'); }
        rect(8, 118, 76, 58, '#173029', 8, '#34d399', 1.5); small('TURN', 46, 142, 22, '#c8ffeb', 'center'); small('UP', 46, 160, 13, '#8fb5a8', 'center'); rect(226, 118, 76, 58, '#173029', 8, '#34d399', 1.5); small('DROP', 264, 142, 22, '#c8ffeb', 'center'); small('SPACE', 264, 160, 13, '#8fb5a8', 'center');
        small('next', 264, 40, 14, '#8fb5a8', 'center'); next.cells.forEach((row, r) => row.forEach((v, c) => { if (v) cell(264 - row.length * 6 + c * 12, 54 + r * 12, TETRIS_COLORS[next.kind], 12); }));
      },
    };
  });
}

// SkyDisorder — Algorithmic Prior Auth: a wall of paperwork, and one ball to get through it.

const KPI_BRICKS = [
  'Form 2B','Audit','Summons','Penalty','Writ',
  'Decree','Statute','Clause','Sub-Rule','Bylaw',
  'Code','Section','Article','Provision','Mandate',
  'Ruling','Edict','Injunction','Ordinance','Charter'
];

function buildBreakout(ctx) {
  return openCabinet(ctx, { id: 'breakout', most: 38, par: (s) => 10 + s * 2, how: 'Break the paperwork. Left and right, the mouse or a finger. An APPEAL is a second ball, a WAIVER a wider paddle.' }, (g) => {
    const COLS = 6, ROWS = 4, BW = 50, BH = 17, LOW = 194, COLORS = ['#f59e0b', '#ef7d32', '#d9536f', '#8b6cf0'], STRONG = ['#f59e0b', '#ef7d32', '#ff8fa5', '#b9a5ff'], names = [...KPI_BRICKS].sort(() => Math.random() - 0.5);
    let bricks = [], balls = [], paddle = 155, wide = 0, broken = 0, serve = 0.4;
    const wall = () => { const gifts = [Math.floor(rand(0, 12)), 12 + Math.floor(rand(0, 12))]; bricks = Array.from({ length: COLS * ROWS }, (_, i) => ({ x: 5 + (i % COLS) * BW, y: 27 + Math.floor(i / COLS) * BH, row: Math.floor(i / COLS), gift: i === gifts[0] ? 'APPEAL' : i === gifts[1] ? 'WAIVER' : '', name: names[i % names.length] })); };
    const tint = (brick) => (st.settings.contrast ? STRONG : COLORS)[brick.row];
    const half = () => (wide > 0 ? g.pick(50, 42, 32) : g.pick(36, 28, 20)), launch = (x, a = rand(0.5, 0.85) * (Math.random() < 0.5 ? 1 : -1)) => balls.push({ x, y: LOW - 8, a, vx: Math.sin(a), vy: -Math.cos(a) });
    const speed = () => Math.min(g.pick(240, 275, 310), (178 + broken * 3) * g.pace);
    const smash = (b, brick) => {
      const fromSide = b.px < brick.x || b.px > brick.x + BW; if (fromSide) b.vx = -b.vx; else b.vy = -b.vy;
      bricks.splice(bricks.indexOf(brick), 1); broken++; g.add(5, brick.x + BW / 2, brick.y + 6); g.spark(brick.x + BW / 2, brick.y + BH / 2, tint(brick), 9); g.sound('hit');
      if (brick.gift === 'APPEAL') { launch(paddle); g.word('SECOND BALL', 155, 130, COL.yel); g.sound('good'); } if (brick.gift === 'WAIVER') { wide = 12; g.word('WIDER PADDLE', 155, 130, COL.yel); g.sound('good'); }
      if (!bricks.length) { g.add(10); wall(); g.word('MORE PAPERWORK', 155, 120, COL.yel); }
    };
    const fly = (b, h) => {
      b.px = b.x; b.x += b.vx * h; b.y += b.vy * h;
      if ((b.x < 4 && b.vx < 0) || (b.x > CAB.W - 4 && b.vx > 0)) { b.vx = -b.vx; g.sound('wall'); } if (b.y < CAB.TOP + 4 && b.vy < 0) { b.vy = -b.vy; g.sound('wall'); }
      if (b.vy > 0 && b.y > LOW - 5 && b.y < LOW + 6 && Math.abs(b.x - paddle) < half() + 4) { const a = clamp((b.x - paddle) / half(), -1, 1) * 1.05; b.vx = Math.sin(a); b.vy = -Math.cos(a); g.sound('tick'); }
      const brick = bricks.find(k => b.x > k.x - 3 && b.x < k.x + BW + 3 && b.y > k.y - 3 && b.y < k.y + BH + 3); if (brick) smash(b, brick);
    };
    wall();
    return {
      status: () => `${broken} forms broken`,
      step(dt) {
        const keys = (g.held.right ? 1 : 0) - (g.held.left ? 1 : 0); if (keys) { paddle += keys * 300 * dt; g.aim = null; } else if (g.aim) paddle += clamp(g.aim.x - paddle, -1100 * dt, 1100 * dt);
        paddle = clamp(paddle, half() + 3, CAB.W - half() - 3); wide = Math.max(0, wide - dt);
        if (!balls.length) { if ((serve -= dt) <= 0) { launch(paddle); serve = 0.6; } return; }
        for (let left = speed() * dt; left > 0; left -= 3) for (const b of balls) fly(b, Math.min(3, left));
        balls = balls.filter(b => { if (b.y < CAB.H + 6) return true; if (balls.length === 1) { g.add(-10, b.x, 180); g.sound('bad'); g.shake(4); } return false; });
      },
      draw() {
        rect(0, 0, CAB.W, CAB.H, '#1c130b');
        for (const b of bricks) { rect(b.x + 1, b.y + 1, BW - 2, BH - 2, b.gift ? '#f7e06a' : tint(b), 3); small(b.gift || b.name, b.x + BW / 2, b.y + BH / 2 + 0.5, Math.min(14, 46 / ((b.gift || b.name).length * readWide)), '#1c130b', 'center'); }
        rect(paddle - half(), LOW, half() * 2, 7, wide > 0 ? '#f7e06a' : '#ffe29a', 3.5); X.fillStyle = '#fff'; for (const b of balls) { X.beginPath(); X.arc(b.x, b.y, 4, 0, 7); X.fill(); }
        if (!balls.length) { X.beginPath(); X.arc(paddle, LOW - 5, 4, 0, 7); X.fill(); }
      },
    };
  });
}

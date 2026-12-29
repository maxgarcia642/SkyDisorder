// SkyDisorder — Predictive Ledger Audit: four pairs of papers, seen once.

const PASSWORD_PAIRS = [
  'Encrypted Wire','Memo Dissent','Ledger Open','Prior Auth 99',
  'Sub-Ledger X','Oracle Key 4','Void Clause','Shadow Holdings'
];

function buildMemory(ctx) {
  return openCabinet(ctx, { id: 'memory', most: 24, par: () => 65, how: 'All papers are shown once. Then find the pairs: click or tap, or arrows and SPACE.' }, (g) => {
    const need = (g.seconds < 13 ? 3 : 4) - g.pick(g.seconds < 20 ? 1 : 0, 0, 0), CW = need > 3 ? 68 : 84, CH = 80, GAP = 7, X0 = (CAB.W - need * CW - (need - 1) * GAP) / 2, Y0 = 30, INK = ['#ffd54a', '#7be0a0', '#7fd4ff', '#ff9ac8'], cards = need * 2;
    const words = [...(g.skin.pairs || PASSWORD_PAIRS)].sort(() => Math.random() - 0.5).slice(0, need), deck = Array.from({ length: cards }, (_, i) => i % need).sort(() => Math.random() - 0.5).map(pair => ({ pair, open: false, found: 0, face: 1 }));
    let peek = g.pick(2.8, 1.7, 1.1), open = [], back = 0, pairs = 0, wrong = 0, cursor = -1;
    const LOOK = 1.7; g.left -= Math.max(0, LOOK - peek);                       // the clock counts the same look for everybody: it waits while a longer one lasts, and what is missing of a shorter one is no time to play
    const place = (i) => [X0 + (i % need) * (CW + GAP), Y0 + Math.floor(i / need) * (CH + GAP)], under = (x, y) => deck.findIndex((_, i) => { const [cx, cy] = place(i); return x > cx && x < cx + CW && y > cy && y < cy + CH; });
    const close = () => { open.forEach(i => { deck[i].open = false; }); open = []; back = 0; };
    const flip = (i) => {
      const card = deck[i]; if (!card || peek > 0 || card.found || card.open) return; if (back > 0) close(); card.open = true; open.push(i); g.sound('tick'); if (open.length < 2) return;
      const [a, b] = open.map(n => deck[n]); if (a.pair !== b.pair) { back = 0.75; wrong++; if (wrong > 1) g.add(-4); g.sound('bad'); return; }
      a.found = b.found = 1; open = []; pairs++; const [x, y] = place(i); g.add(50 / need, x + CW / 2, y + 20); g.spark(x + CW / 2, y + CH / 2, INK[a.pair], 14); g.sound('good'); if (pairs === need) g.end('ALL MATCHED', true, Math.max(0, 50 - g.raw) + 50 * Math.min(1, g.left / g.seconds / g.pick(0.55, 0.65, 0.8)));
    };
    return {
      status: () => `${pairs} of ${need} pairs`, tap: (x, y) => { cursor = -1; flip(under(x, y)); }, hover: (x, y) => { if (cursor >= 0 && under(x, y) >= 0) cursor = -1; },
      key(name) { if (name === 'go') { flip(cursor); return; } const by = { left: -1, right: 1, up: -need, down: need }[name]; if (by) cursor = cursor < 0 ? 0 : (cursor + by + cards) % cards; },
      step(dt) { if (peek > LOOK) g.left += dt; peek = Math.max(0, peek - dt); if (back > 0 && (back -= dt) <= 0) close(); for (const c of deck) { const up = peek > 0 || c.open || c.found; c.face = clamp(c.face + (up ? 1 : -1) * dt * 7, 0, 1); } },
      draw() {
        rect(0, 0, CAB.W, CAB.H, '#171030');
        deck.forEach((c, i) => {
          const [x, y] = place(i), up = c.face > 0.5, wide = CW * Math.max(0.06, Math.abs(c.face * 2 - 1)), hot = i === cursor || (cursor < 0 && g.aim && under(g.aim.x, g.aim.y) === i), ink = INK[c.pair];
          X.save(); X.translate(x + CW / 2, y + CH / 2); rect(-wide / 2, -CH / 2, wide, CH, up ? (c.found ? 'rgba(40,90,60,.75)' : '#2b2150') : '#251b45', 6, hot ? '#fff' : up ? ink : '#6f5bb0', hot ? 2.5 : 1.5);
          if (wide > CW * 0.6) { if (up) words[c.pair].split(' ').forEach((w, n, all) => small(w, 0, (n - (all.length - 1) / 2) * 17, Math.min(19, (CW - 8) / (w.length * readWide)), c.found && st.settings.contrast ? '#fff' : ink, 'center')); else txt('?', 0, 2, 20, '#8f7bd6'); } X.restore();
        });
      },
    };
  });
}

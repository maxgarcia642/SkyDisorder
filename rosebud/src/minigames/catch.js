// SkyDisorder — Forgeharvest Yield Sorting: catch what is good, let the rest fall.

const CATCH_ITEMS_FLAVOR = [
  { name: 'Meat', pts: 5, glyph: '🍖' },
  { name: 'Metal', pts: 6, glyph: '🔩' },
  { name: 'Biomass', pts: 4, sprite: 'assets/forgeharvest_yield.webp', glyph: '🌱' }
];
const CATCH_HAZARDS = [{ name: 'Hazard', glyph: '💀', bad: true }, { name: 'Hazard', glyph: '☢️', bad: true }];

function buildCatch(ctx) {
  return openCabinet(ctx, { id: 'catch', most: 24, par: (s) => s * 7 - 5, how: 'Catch the yield, dodge the hazards. Left and right, the mouse or a finger. Five in a row pay double.' }, (g) => {
    const HALF = g.pick(40, 32, 26), DECK = 182, drone = loadSprite('assets/drone.webp'), yields = loadSprite(CATCH_ITEMS_FLAVOR[2].sprite); let at = 155, lean = 0, next = 0, caught = 0, row = 0, items = [];
    const land = (n) => {
      if (n.item.bad) { row = 0; g.add(-14, n.x, DECK - 14); g.spark(n.x, DECK, '#ff8f86', 14, 140); g.sound('bad'); g.shake(5); return; }
      caught++; row++; g.add(n.item.pts * (row >= 5 ? 2 : 1), n.x, DECK - 14); g.spark(n.x, DECK, row >= 5 ? '#ffe066' : '#ffd0a8', 6); g.sound(row >= 5 ? 'good' : 'hit');
    };
    return {
      status: () => (row >= 5 ? `${caught} caught, ${row} in a row` : `${caught} caught`),
      step(dt) {
        const keys = (g.held.right ? 1 : 0) - (g.held.left ? 1 : 0), was = at; if (keys) { at += keys * 290 * dt; g.aim = null; } else if (g.aim) at += clamp(g.aim.x - at, -1000 * dt, 1000 * dt);
        at = clamp(at, HALF, CAB.W - HALF); lean += (clamp((at - was) / dt / 900, -0.35, 0.35) - lean) * Math.min(1, dt * 10);
        if ((next -= dt) <= 0) { next = rand(0.42, 0.62) / g.pace; const bad = Math.random() < g.pick(0.15, 0.24, 0.32); items.push({ x: rand(22, CAB.W - 22), y: CAB.TOP - 8, v: rand(78, 122) * g.pace * (1 + (g.seconds - g.left) * 0.012), spin: rand(-2, 2), turn: 0, item: bad ? pickRandom(CATCH_HAZARDS) : pickRandom(CATCH_ITEMS_FLAVOR) }); }
        items = items.filter(n => {
          n.y += n.v * dt; n.turn += n.spin * dt; if (n.y > DECK - 10 && n.y < DECK + 8 && Math.abs(n.x - at) < HALF + 5) { land(n); return false; }
          if (n.y > CAB.H + 10) { if (!n.item.bad) row = 0; return false; } return true;
        });
      },
      draw() {
        rect(0, 0, CAB.W, CAB.H, '#3b2413'); X.fillStyle = 'rgba(0,0,0,.18)'; for (let x = 0; x < CAB.W; x += 62) X.fillRect(x, CAB.TOP, 31, CAB.H); rect(0, 200, CAB.W, 10, '#20130a');
        for (const n of items) {
          X.save(); X.translate(n.x, n.y); X.rotate(n.turn); if (n.item.bad) { X.fillStyle = 'rgba(255,80,70,.28)'; X.beginPath(); X.arc(0, 0, 14, 0, 7); X.fill(); }
          if (n.item.sprite && cabPicture(yields, -13, -13, 26, 26)) { X.restore(); continue; } X.font = '20px sans-serif'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = '#fff'; X.fillText(n.item.glyph, 0, 1); X.restore();
        }
        X.save(); X.translate(at, DECK + 4); X.rotate(lean); if (!cabPicture(drone, -HALF, -13, HALF * 2, 22)) rect(-HALF, -4, HALF * 2, 10, '#fb923c', 4); X.restore();
      },
    };
  });
}

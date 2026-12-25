// SkyDisorder — Mechanical Crow Navigation: Lord Buzzwick's drone, and everybody who stands in its way.

const FLAPPY_HAZARDS = [
  'COMMITTEE','THE BARON','LADY SYNERGY','MAGISTRATE',
  'LOCAL TEA','GOODWIFE','THE ALGORITHM','SIR WASTREL'
];

/** After a crash the drone blinks, never more than three times in a second. With calm motion it does not blink: it stays pale until it has recovered. */
const droneFaint = (dizzy, calm) => dizzy > 0 && (calm || Math.floor(dizzy * 5) % 2 === 1);

function buildFlappy(ctx) {
  return openCabinet(ctx, { id: 'flappy', most: 24, par: (s) => 5 + s * 3, how: 'Through the gaps. SPACE, UP, a click or a tap flaps once.' }, (g) => {
    const AT = 74, HALF = 15, GROUND = CAB.H - 10, slow = g.pick(0.8, 1, 1), look = loadSprite('assets/drone.webp'); let y = 105, vy = -60, dizzy = 0, cleared = 0, gates = [], far = 0;
    const gate = (x) => { const gap = Math.max(g.pick(72, 58, 55), g.pick(104, 88, 83) - cleared * 1.8); gates.push({ x, top: rand(CAB.TOP + 22, GROUND - 22 - gap), gap, name: pickRandom(FLAPPY_HAZARDS), done: false }); };
    const flap = () => { vy = -205 * slow; g.sound('flap'); g.spark(AT - 8, y + 8, '#c8fbff', 3, 50); };
    const crash = () => { if (dizzy > 0) return; dizzy = 1.2; g.add(-5, AT + 20, y - 12); g.spark(AT, y, '#ff8f86', 14, 140); g.sound('bad'); g.shake(5); };
    gate(230); gate(360);
    return {
      status: () => `${cleared} gaps cleared`, key: (name) => { if (name === 'go' || name === 'up') flap(); }, tap: flap,
      step(dt) {
        const v = 104 * g.pace; far += v * dt; dizzy = Math.max(0, dizzy - dt); vy += 640 * slow * slow * dt; y += vy * dt;                 // slower and just as high
        if (y < CAB.TOP + 9) { y = CAB.TOP + 9; vy = 30; } if (y > GROUND - 8) { y = GROUND - 8; vy = -190 * slow; crash(); }
        for (const p of gates) {
          p.x -= v * dt; if (Math.abs(p.x - AT) < HALF + 11 && (y - 6 < p.top || y + 6 > p.top + p.gap)) crash();
          if (!p.done && p.x < AT - HALF) { p.done = true; if (dizzy <= 0) { cleared++; g.add(7, AT, y - 18); g.sound('good'); } }
        }
        gates = gates.filter(p => p.x > -30); while (gates.length < 3) gate(Math.max(...gates.map(p => p.x), 180) + rand(122, 140));
      },
      draw() {
        const strong = st.settings.contrast, wood = strong ? '#0b5a33' : '#2f9e60', edge = strong ? '#8df0b0' : '#0c3b22'; rect(0, 0, CAB.W, CAB.H, '#17465a');      // the names on the posts are white: with HIGH CONTRAST the posts are dark with a bright edge, and no scenery stands behind them
        if (!strong) {
          X.fillStyle = '#1f5b70'; for (let i = 0; i < 9; i++) { const x = ((i * 46 - far * 0.25) % 400 + 400) % 400 - 46; X.fillRect(x, 120 - (i * 37 % 40), 34, 100); }
          X.fillStyle = 'rgba(255,255,255,.2)'; for (let i = 0; i < 4; i++) { const x = ((i * 104 - far * 0.12) % 400 + 400) % 400 - 50; X.beginPath(); X.ellipse(x, 48 + i % 2 * 22, 26, 7, 0, 0, 7); X.fill(); }
        }
        for (const p of gates) {
          const low = p.top + p.gap; rect(p.x - HALF, CAB.TOP - 6, HALF * 2, p.top - CAB.TOP + 6, wood, 3, edge, 1.5); rect(p.x - HALF, low, HALF * 2, GROUND - low + 4, wood, 3, edge, 1.5); rect(p.x - HALF - 3, p.top - 7, HALF * 2 + 6, 7, '#46c07c', 2, edge, 1); rect(p.x - HALF - 3, low, HALF * 2 + 6, 7, '#46c07c', 2, edge, 1);
          const below = GROUND - low > p.top - CAB.TOP, room = (below ? GROUND - low : p.top - CAB.TOP) - 14; X.save(); X.translate(p.x + 1, below ? (low + 7 + GROUND) / 2 : (CAB.TOP + p.top - 7) / 2); X.rotate(-Math.PI / 2); small(p.name, 0, 0, Math.min(17, room / (p.name.length * readWide)), '#eafff2', 'center'); X.restore();
        }
        rect(0, GROUND, CAB.W, 10, '#0c3b22');
        X.save(); if (droneFaint(dizzy, st.settings.calm)) X.globalAlpha *= 0.35; X.translate(AT, y); X.rotate(clamp(vy / 700, -0.4, 0.6)); if (!cabPicture(look, -17, -10, 34, 20)) rect(-13, -5, 26, 10, '#dfe8ee', 4); X.restore();
      },
    };
  });
}

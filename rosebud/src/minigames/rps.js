// SkyDisorder — Coastal Shadow Term Sheet: read what the other side leans towards, and pick what beats it.

const RPS_CHOICES = [
  { id: 'rock', label: 'LAWYER', beats: 'scissors' },
  { id: 'paper', label: 'SIGN', beats: 'rock' },
  { id: 'scissors', label: 'WALK AWAY', beats: 'paper' }
];

function buildRps(ctx) {
  return openCabinet(ctx, { id: 'rps', most: 25, par: () => 65, how: 'The bars show what the other side leans towards. Pick what beats it: click, tap, or 1, 2, 3.' }, (g) => {
    const choices = g.skin.choices || RPS_CHOICES, named = (id) => choices.find(c => c.id === id), them = pickRandom(KAREN_NAMES), CW = 92, CY = 132, CH = 66, rounds = clamp(Math.round(g.seconds / 5), 2, 5);
    let lean = [], round = 0, wins = 0, pick = 1, show = null;
    const deal = () => { const most = rand(0.52, 0.72) + g.pick(0.12, 0, -0.1), split = rand(0.25, 0.75), order = [0, 1, 2].sort(() => Math.random() - 0.5); lean = []; lean[order[0]] = most; lean[order[1]] = (1 - most) * split; lean[order[2]] = (1 - most) * (1 - split); };
    const choose = (i) => {
      if (show || !choices[i]) return; let r = Math.random(), n = 0; while (n < 2 && (r -= lean[n]) > 0) n++;
      const me = choices[i], other = choices[n], won = me.beats === other.id, draw = me === other; g._lastPivotChoiceId = me.id; round++; if (won) wins++;
      g.raw += (won ? 100 : draw ? 45 : 8) / rounds; show = { me, other, t: 0, word: won ? 'WON' : draw ? 'EVEN' : 'LOST', color: won ? COL.grn : draw ? COL.yel : COL.red }; g.sound(won ? 'good' : draw ? 'hit' : 'bad'); if (won) g.spark(155, 104, '#8df0b0', 16, 130); else if (!draw) g.shake(3);
    };
    const under = (x, y) => (y > CY - 4 && y < CY + CH + 4 ? [0, 1, 2].findIndex(i => x > 10 + i * 99 && x < 10 + i * 99 + CW) : -1);
    deal();
    return {
      status: () => `round ${Math.min(rounds, round + (show ? 0 : 1))} of ${rounds}, ${wins} won`, tap: (x, y) => choose(under(x, y)), hover: (x, y) => { const i = under(x, y); if (i >= 0) pick = i; },
      key(name) { if (name === 'left') pick = (pick + 2) % 3; else if (name === 'right') pick = (pick + 1) % 3; else if (name === 'go') choose(pick); else choose(Number(name) - 1); },
      step(dt) { if (!show) return; show.t += dt; if (show.t > 1.1) { show = null; if (round >= rounds) g.end(g.raw >= 50 ? 'SIGNED' : 'DILUTED', g.raw >= 50, g.raw >= 50 ? g.left * 0.6 : 0); else deal(); } },
      draw() {
        rect(0, 0, CAB.W, CAB.H, '#220d1c');
        if (show) {
          const slide = (1 - Math.min(1, show.t * 6)) * 60; rect(18 - slide, 60, 118, 60, '#3d1a33', 7, '#ffd1e8', 1.5); rect(174 + slide, 60, 118, 60, '#3d1a33', 7, '#ff8fc4', 1.5);
          small('thou', 77 - slide, 72, 14, '#c9a3b8', 'center'); small(show.me.label, 77 - slide, 96, 24, '#fff', 'center'); small(them, 233 + slide, 72, 14, '#c9a3b8', 'center'); small(show.other.label, 233 + slide, 96, 24, '#fff', 'center'); txt(show.word, 155, 160, 20, show.color); return;
        }
        small(`${them} leans towards`, 155, 34, 16, '#ff8fc4', 'center');
        choices.forEach((c, i) => { const y = 54 + i * 23; small(c.label, 92, y, 17, '#fff', 'right'); rect(102, y - 6, 170, 12, 'rgba(255,255,255,.1)', 4); rect(102, y - 6, 170 * lean[i], 12, lean[i] > 0.5 ? '#ff6eb4' : '#a4517f', 4); });
        choices.forEach((c, i) => { const x = 10 + i * 99, on = i === pick; rect(x, CY, CW, CH, on ? '#5a2348' : '#371630', 7, on ? '#fff' : '#ff8fc4', on ? 2.5 : 1.5); small(String(i + 1), x + 8, CY + 11, 14, '#c9a3b8'); small(c.label, x + CW / 2, CY + 30, 21, '#fff', 'center'); small(`beats ${named(c.beats).label}`, x + CW / 2, CY + 50, 14, '#e9b7d2', 'center'); });
      },
    };
  });
}

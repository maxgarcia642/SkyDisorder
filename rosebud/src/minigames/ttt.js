// SkyDisorder — Stealth Founder Vibe Check: three in a row on a whiteboard, against the algorithm.

const TTT_QUESTIONS = [
  'Explain fractional dirt?','Reverse a synergy?','Design a stealth yacht?','Pre-violate an audit?','Roast a pitch deck?','Pivot to nowhere?'
];
const TTT_LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
/** The colours of the whiteboard, and of the blackboard that stands there with HIGH CONTRAST: bright letters would be lost on white. */
const TTT_WHITE = { ground: '#e9eef6', word: '#1b2338', ask: '#5d6c8a', field: '#dbe3ef', edge: '#aebbd0', hot: '#fff', mark: '#1b2338', number: '#a9b6cb', won: '#bdf0cf', lost: '#ffd0cb', X: '#1f7ae0', O: '#e04848' };
const TTT_BLACK = { ground: '#000', word: '#fff', ask: '#fff', field: '#000', edge: '#aebbd0', hot: '#000', mark: '#fff', number: '#fff', won: '#0f5c34', lost: '#8a2626', X: '#8cc8ff', O: '#ffb0a8' };

function buildTtt(ctx) {
  return openCabinet(ctx, { id: 'ttt', most: 20, par: () => 65, how: 'Three in a row. Click or tap a field, or press 1 to 9, or arrows and SPACE.' }, (g) => {
    const CW = 62, CH = 48, GAP = 5, X0 = (CAB.W - 3 * CW - 2 * GAP) / 2, Y0 = 46, rounds = g.seconds < 15 ? 1 : 2, sharp = Math.min(0.95, g.pick(0.35, 0.62, 0.85) + g.later * 1.2);
    let question, board, drawn, round = 0, think = 0, cursor = 4, line = null, keys = false, rest = 0, last = '';
    const fresh = () => { question = pickRandom(TTT_QUESTIONS); board = Array(9).fill(null); drawn = Array(9).fill(0); line = null; round++; think = round % 2 ? 0 : 0.6; }; fresh();
    const wins = (who) => TTT_LINES.find(l => l.every(i => board[i] === who)), place = (i) => [X0 + (i % 3) * (CW + GAP), Y0 + Math.floor(i / 3) * (CH + GAP)], under = (x, y) => board.findIndex((_, i) => { const [cx, cy] = place(i); return x > cx && x < cx + CW && y > cy && y < cy + CH; });
    /** Is this round decided? The last one ends the game; with time to spare a win counts a little more. */
    const settle = () => {
      line = wins('X') || wins('O'); if (!line && !board.every(Boolean)) return false; const mine = line && board[line[0]] === 'X';
      g.raw += (mine ? 100 : line ? 10 : 50) / rounds; last = mine ? 'THOU ART FUNDED' : line ? 'THE ALGORITHM WINS' : 'A DRAW'; if (mine) g.spark(155, 120, '#8df0b0', 24, 160);
      if (round === rounds) g.end(last, g.raw >= 50, mine ? g.left : 0); else { rest = 1.1; g.sound(mine ? 'good' : line ? 'bad' : 'hit'); } return true;
    };
    const mark = (i) => { if (rest > 0 || think > 0 || i < 0 || board[i]) return; board[i] = 'X'; g.sound('hit'); if (!settle()) think = 0.45; };
    /** Takes a win when it sees one, and most of the time blocks thine. */
    const answer = () => {
      const free = board.map((v, i) => (v ? -1 : i)).filter(i => i >= 0), finishes = (who) => free.find(i => { board[i] = who; const won = wins(who); board[i] = null; return won; });
      let i = finishes('O'); if (i === undefined && Math.random() < sharp) i = finishes('X'); if (i === undefined) i = !board[4] && Math.random() < sharp ? 4 : pickRandom(free); board[i] = 'O'; g.sound('land'); settle();
    };
    return {
      status: () => (rounds > 1 ? `round ${round} of ${rounds}: ` : '') + (think > 0 ? 'the algorithm thinks' : 'thy move'), tap: (x, y) => { keys = false; mark(under(x, y)); }, hover: (x, y) => { const i = under(x, y); if (i >= 0) { cursor = i; keys = false; } },
      key(name) { if (name === 'go') { mark(cursor); return; } if (Number(name)) { mark(Number(name) - 1); return; } keys = true; const c = cursor % 3, r = Math.floor(cursor / 3); cursor = ((r + (name === 'down') - (name === 'up') + 3) % 3) * 3 + (c + (name === 'right') - (name === 'left') + 3) % 3; },
      step(dt) { board.forEach((v, i) => { if (v) drawn[i] = Math.min(1, drawn[i] + dt * 5); }); if (rest > 0) { if ((rest -= dt) <= 0) fresh(); return; } if (think > 0 && (think -= dt) <= 0) answer(); },
      draw() {
        const ink = st.settings.contrast ? TTT_BLACK : TTT_WHITE; rect(0, 0, CAB.W, CAB.H, ink.ground); small(rest > 0 ? last : `"${question}"`, CAB.W / 2, 34, rest > 0 ? 20 : 17, rest > 0 ? ink.word : ink.ask, 'center');
        board.forEach((v, i) => {
          const [x, y] = place(i), hot = i === cursor && !v && think <= 0 && rest <= 0 && (keys || g.aim), won = line && line.includes(i); rect(x, y, CW, CH, won ? (v === 'X' ? ink.won : ink.lost) : hot ? ink.hot : ink.field, 6, hot ? ink.mark : ink.edge, hot ? 2.5 : 1.5); if (!v) { small(String(i + 1), x + 6, y + 10, 13, ink.number); return; }
          const k = g.over ? 1 : drawn[i], cx = x + CW / 2, cy = y + CH / 2, r = 15; X.lineWidth = 6; X.lineCap = 'round'; X.strokeStyle = ink[v]; X.beginPath();
          if (v === 'O') X.arc(cx, cy, r, -1.6, -1.6 + 6.283 * k); else { const a = Math.min(1, k * 2), b = Math.max(0, k * 2 - 1); X.moveTo(cx - r, cy - r); X.lineTo(cx - r + 2 * r * a, cy - r + 2 * r * a); if (b) { X.moveTo(cx + r, cy - r); X.lineTo(cx + r - 2 * r * b, cy - r + 2 * r * b); } } X.stroke();
        });
      },
    };
  });
}

// SkyDisorder — Watching others play, with a wager in play money.

// HUMOR-SHARPEN — commentary pools for the watch-mode booth
const WATCH_COMMENTARY_A = [
  'Team Disruption steals the hole and immediately claims they invented golf!',
  'Disruption sinks it! Their newsletter will call this "product-market fit."',
  'Hole to Disruption. Somewhere, a deck updates itself.',
  'Disruption wins it and thanks their own grindset. The ball did the work.'
];
const WATCH_COMMENTARY_B = [
  'The Bootstrappers answer back! No funding, no fear, no lunch budget!',
  'Bootstrappers take it — with a club they fixed themselves. Twice.',
  'Hole to the Bootstrappers. The crowd nods. Henrietta pours.',
  'Bootstrappers win! Their victory speech: "okay, next hole."'
];

function createWatchMatch() {
  const ids = Object.keys(ARCHETYPE_STATS).sort(() => Math.random() - 0.5);
  st.watch = {
    teamA: { name: 'Team Disruption', ids: ids.slice(0, 4), score: 0 },
    teamB: { name: 'Team Bootstrapper', ids: ids.slice(4, 8), score: 0 },
    bet: 0,
    betOn: null,
    phase: 'betting',
    timer: 0,
    hole: 1,
    commentary: 'Place your bet. The house always wins. The house is a committee.',
    // USER-PLAYTEST-FIX — ballX is now progress (px) across the watch field; ballZ is arc height
    ballX: 0,
    ballZ: 0,
    winner: null,
  };
}

function teamStrength(ids) {
  return ids.reduce((sum, id) => sum + (ARCHETYPE_STATS[id]?.base || 50), 0) / Math.max(1, ids.length);
}

function placeWatchBet(amount, side) {
  if (st.money < amount) {
    addPopup('Not enough cash', W / 2, 170, COL.red, 11);
    playFail();
    return;
  }
  st.money -= amount;
  st.watch.bet = amount;
  st.watch.betOn = side;
  st.watch.phase = 'sim';
  st.watch.timer = 0;
  playClick();
}

function updateWatch(dt) {
  if (!st.watch) return;
  if (st.watch.phase !== 'sim') return;
  st.watch.timer += dt;
  // USER-PLAYTEST-FIX — ball arcs across the watch field and lands at the flag,
  // instead of being drawn below the field in the void.
  const flightDur = 1.8;
  const progress = Math.min(1, st.watch.timer / flightDur);
  st.watch.ballX = progress * 420; // tee (126+20) → flag (~570)
  st.watch.ballZ = Math.max(0, Math.sin(progress * Math.PI) * 80);
  if (st.watch.timer > flightDur) {
    const rollA = teamStrength(st.watch.teamA.ids) + rand(0, 28);
    const rollB = teamStrength(st.watch.teamB.ids) + rand(0, 28);
    st.watch.winner = rollA >= rollB ? 'A' : 'B';
    if (st.watch.winner === 'A') st.watch.teamA.score += 1;
    else st.watch.teamB.score += 1;
    st.watch.commentary = st.watch.winner === 'A' ? pickRandom(WATCH_COMMENTARY_A) : pickRandom(WATCH_COMMENTARY_B); // HUMOR-SHARPEN
    addBurst(570, 400, st.watch.winner === 'A' ? COL.cyan : COL.pink, 14, 110, false); // JUICE — landing pop
    st.watch.hole += 1;
    st.watch.timer = 0;
    st.watch.ballX = 0;
    if (st.watch.hole > 3) {
      st.watch.phase = 'result';
      const finalWinner = st.watch.teamA.score >= st.watch.teamB.score ? 'A' : 'B';
      if (st.watch.bet > 0 && finalWinner === st.watch.betOn) {
        const win = st.watch.bet * 2;
        st.money += win;
        addPopup(`Won $${win}!`, W / 2, 160, COL.grn, 13);
        playSuccess();
      } else if (st.watch.bet > 0) {
        addPopup('Bet lost', W / 2, 160, COL.red, 12);
        playFail();
      }
    }
  }
}

function drawWatch() {
  rect(0, 0, W, H, 'rgba(0,0,0,0.94)');
  panel(28, 18, W - 56, H - 36, '📺 WATCH MODE');
  if (!st.watch) createWatchMatch();
  txt(`Cash $${Math.floor(st.money).toLocaleString()}`, W - 46, 50, 7, COL.grn, false, 'right'); // USER-PLAYTEST-FIX — right-aligned so it never clips

  rect(56, 82, 274, 150, 'rgba(0,0,0,0.45)', 8, COL.cyan, 2);
  rect(420, 82, 274, 150, 'rgba(0,0,0,0.45)', 8, COL.pink, 2);
  txt(st.watch.teamA.name, 193, 102, 8, COL.cyan, false);
  txt(st.watch.teamB.name, 557, 102, 8, COL.pink, false);
  st.watch.teamA.ids.forEach((id, i) => txt(ARCHETYPE_STATS[id].name, 193, 132 + i * 20, 5, '#dbeafe', false));
  st.watch.teamB.ids.forEach((id, i) => txt(ARCHETYPE_STATS[id].name, 557, 132 + i * 20, 5, '#fde7f3', false));
  txt(`${st.watch.teamA.score}`, 193, 214, 14, COL.cyan, true);
  txt(`${st.watch.teamB.score}`, 557, 214, 14, COL.pink, true);

  // USER-PLAYTEST-FIX — the watch field is self-contained: fixed tee, fixed flag,
  // ball arcs between them. Nothing renders below the turf anymore.
  rect(120, 256, 510, 180, 'rgba(0,0,0,0.45)', 8, COL.gold, 1);
  const world = getWorld();
  const g = X.createLinearGradient(120, 256, 120, 430);
  g.addColorStop(0, world.sky[0]); g.addColorStop(0.5, world.sky[1]); g.addColorStop(0.5, world.ground); g.addColorStop(1, '#12320f');
  X.fillStyle = g;
  X.fillRect(126, 262, 498, 168);
  // Tee marker
  rect(142, 404, 8, 4, '#e8e8e8', 2);
  // Hole + flag, aligned to the field's own ground line
  X.fillStyle = '#111';
  X.beginPath(); X.ellipse(572, 408, 9, 3.5, 0, 0, Math.PI * 2); X.fill();
  rect(571, 372, 3, 36, '#f1c40f');
  const watchFlap = Math.sin(st.time * 6) * 3;
  X.fillStyle = COL.flag;
  X.beginPath();
  X.moveTo(574, 372);
  X.quadraticCurveTo(596 + watchFlap, 380, 574, 388);
  X.closePath();
  X.fill();
  if (st.watch.phase === 'sim') {
    const bx = 146 + st.watch.ballX;
    const by = 406 - st.watch.ballZ;
    // Ball shadow stays on the turf
    X.fillStyle = 'rgba(0,0,0,0.3)';
    X.beginPath(); X.ellipse(bx, 407, 5, 2, 0, 0, Math.PI * 2); X.fill();
    X.fillStyle = '#fff';
    X.beginPath(); X.arc(bx, by, 6, 0, Math.PI * 2); X.fill();
  }
  txt(st.watch.commentary.slice(0, 88), W / 2, 452, 5.5, COL.gold, false);

  if (st.watch.phase === 'betting') {
    drawButton(170, 466, 110, 28, '$500 on A', st.money >= 500, COL.cyan);
    drawButton(320, 466, 110, 28, '$1000 on A', st.money >= 1000, COL.grn);
    drawButton(470, 466, 110, 28, '$500 on B', st.money >= 500, COL.pink);
  } else if (st.watch.phase === 'result') {
    drawButton(W / 2 - 90, 466, 180, 28, 'NEW MATCH', true, COL.grn);
  }
  drawButton(W / 2 - 70, H - 56, 140, 28, '← BACK', true, '#888'); // USER-PLAYTEST-FIX — raised inside the panel
}

function clickWatch(mx, my) {
  // USER-PLAYTEST-FIX — hitboxes match the redrawn button positions
  if (st.watch.phase === 'betting') {
    if (mx > 170 && mx < 280 && my > 466 && my < 494) return placeWatchBet(500, 'A');
    if (mx > 320 && mx < 430 && my > 466 && my < 494) return placeWatchBet(1000, 'A');
    if (mx > 470 && mx < 580 && my > 466 && my < 494) return placeWatchBet(500, 'B');
  } else if (st.watch.phase === 'result') {
    if (mx > W / 2 - 90 && mx < W / 2 + 90 && my > 466 && my < 494) {
      createWatchMatch();
      playClick();
      return;
    }
  }
  if (mx > W / 2 - 70 && mx < W / 2 + 70 && my > H - 56 && my < H - 28) transitionTo('menu');
}

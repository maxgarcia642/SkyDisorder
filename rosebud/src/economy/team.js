// SkyDisorder — The team: job fair, bench, training.

function initTeam() {
  st.roster = ['bentonville_chad', 'fayetteville_fran', 'burnout_becky'];
  st.bench = [];
  st.teamStats = {};
  for (const id of st.roster) {
    st.teamStats[id] = { stamina: 100, morale: 75, loyalty: 50 };
  }
}

function adjustTeamMorale(delta) {
  for (const id of [...st.roster, ...st.bench]) {
    if (!st.teamStats[id]) continue;
    st.teamStats[id].morale = clamp(st.teamStats[id].morale + delta, 0, 100);
  }
}

function refreshJobOffers() {
  const allIds = Object.keys(ARCHETYPE_STATS);
  const taken = new Set([...st.roster, ...st.bench, ...st.discovered.hires.map(h => h.id)]);
  const pool = allIds.filter(id => !taken.has(id));
  pool.sort(() => Math.random() - 0.5);
  // USER-PLAYTEST-FIX — 9 offers fill the full 3×3 fair (scrollable), and the
  // voice line is cached per offer: it was re-randomized EVERY FRAME, which is
  // what made the grey text "glitch out" unreadably.
  st.jobOffers = pool.slice(0, 9).map(id => ({
    id,
    cost: ARCHETYPE_STATS[id].hireCost,
    signingBonus: Math.random() < 0.3 ? 200 + Math.floor(Math.random() * 350) : 0,
    line: getJobOfferLine(id),
  }));
  st.jobFairScroll = 0;
}

// USER-PLAYTEST-FIX — scroll support so the third fair row is reachable
function clampJobFairScroll() {
  const rows = Math.ceil(st.jobOffers.length / 3);
  const contentH = rows * 180;
  const viewH = 412; // cards visible between y≈88 and y≈500
  const maxScroll = Math.max(0, contentH - viewH);
  st.jobFairScroll = clamp(st.jobFairScroll || 0, 0, maxScroll);
  return { maxScroll, contentH, viewH };
}

function hireCharacter(id, cost, signingBonus = 0) {
  if (st.money < cost) {
    addPopup('CAN\'T AFFORD', W / 2, H / 2, COL.red, 12);
    playFail();
    return;
  }
  if (st.roster.length >= 4 && st.bench.length >= 6) {
    addPopup('TEAM FULL', W / 2, H / 2, COL.red, 12);
    playFail();
    return;
  }
  st.money -= cost;
  st.money += signingBonus;
  if (st.roster.length < 4) st.roster.push(id);
  else st.bench.push(id);
  st.teamStats[id] = { stamina: 100, morale: 75, loyalty: 55 };
  addPopup(`HIRED: ${ARCHETYPE_STATS[id].name}`, W / 2, H / 2 - 20, COL.grn, 13);
  addPopup(getArchetypeVoiceLine(id, 'brag'), W / 2, H / 2 + 10, COL.cyan, 8, 4.2);
  if (signingBonus > 0) addPopup(`+$${signingBonus} signing bonus`, W / 2, H / 2 + 34, COL.gold, 10);
  addBurst(W / 2, H / 2 + 20, COL.grn, 14);
  playSuccess();
  refreshJobOffers();
  saveRun();
}

function moveRosterToBench(index) {
  if (index < 0 || index >= st.roster.length || st.bench.length >= 6) return;
  const id = st.roster.splice(index, 1)[0];
  st.bench.push(id);
  addPopup(`${ARCHETYPE_STATS[id].name} benched`, W / 2, 170, COL.ora, 10);
  playClick();
  saveRun();
}

function moveBenchToRoster(index) {
  if (index < 0 || index >= st.bench.length || st.roster.length >= 4) return;
  const id = st.bench.splice(index, 1)[0];
  st.roster.push(id);
  addPopup(`${ARCHETYPE_STATS[id].name} activated`, W / 2, 170, COL.grn, 10);
  playClick();
  saveRun();
}

function fireBenchCharacter(index) {
  if (index < 0 || index >= st.bench.length) return;
  const id = st.bench.splice(index, 1)[0];
  delete st.teamStats[id];
  addPopup(`🔥 ${ARCHETYPE_STATS[id].name} fired`, W / 2, 170, COL.red, 11);
  if (Math.random() < 0.25) {
    const damages = 400 + Math.floor(Math.random() * 1400);
    st.money -= damages;
    addPopup(`⚖️ lawsuit: -$${damages}`, W / 2, 196, COL.ora, 10);
    playFail();
  } else {
    playClick();
  }
  saveRun();
}

function updateTeamAfterHole(result) {
  const active = st.roster[0];
  if (!active || !st.teamStats[active]) return;
  const t = st.teamStats[active];
  const moraleDelta = result === 'great' ? 7 : result === 'good' ? 3 : result === 'bad' ? -7 : -12;
  const staminaDelta = result === 'great' ? -6 : result === 'good' ? -9 : result === 'bad' ? -14 : -18;
  t.morale = clamp(t.morale + moraleDelta, 0, 100);
  t.stamina = clamp(t.stamina + staminaDelta, 0, 100);

  for (const id of st.bench) {
    const bt = st.teamStats[id];
    if (!bt) continue;
    bt.stamina = clamp(bt.stamina + 24, 0, 100);
    bt.morale = clamp(bt.morale + 2, 0, 100);
  }

  if (t.stamina <= 0 && st.bench.length > 0) {
    const reserve = st.bench.shift();
    st.bench.push(active);
    st.roster[0] = reserve;
    addPopup(`${ARCHETYPE_STATS[reserve].name} subbed in`, W / 2, 160, COL.cyan, 10);
  }

  if (t.morale < 18 && Math.random() < (18 - t.morale) / 45) {
    const quitType = ['rage', 'silent', 'linkedin'][Math.floor(Math.random() * 3)];
    const quitMsg = quitType === 'rage' ? 'rage quit' : quitType === 'silent' ? 'ghosted the org chart' : 'took a better LinkedIn offer';
    const idx = st.roster.indexOf(active);
    if (idx >= 0) st.roster.splice(idx, 1);
    delete st.teamStats[active];
    addPopup(`${ARCHETYPE_STATS[active].name} ${quitMsg}!`, W / 2, 145, COL.red, 11);
    if (st.bench.length > 0) st.roster.push(st.bench.shift());
  }
}

function drawTeamMiniHud() {
  if (!st.runActive || st.roster.length === 0) return;
  const active = st.roster[0];
  const t = st.teamStats[active];
  if (!t) return;
  rect(560, 458, 176, 44, 'rgba(0,0,0,0.65)', 6, COL.teal, 1);
  txt(ARCHETYPE_STATS[active].name.split(' ')[0], 650, 472, 6, COL.grn, false);
  txt(ARCHETYPE_STATS[active].role, 650, 486, 5, COL.dim, false);
  rect(570, 492, 70, 6, '#333', 3);
  rect(570, 492, 70 * (t.stamina / 100), 6, t.stamina > 50 ? COL.grn : t.stamina > 20 ? COL.ora : COL.red, 3);
  rect(650, 492, 70, 6, '#333', 3);
  rect(650, 492, 70 * (t.morale / 100), 6, t.morale > 50 ? COL.cyan : t.morale > 20 ? COL.ora : COL.red, 3);
}

function drawJobFair() {
  rect(0, 0, W, H, 'rgba(0,0,0,0.94)');
  panel(30, 20, W - 60, H - 40, '🎪 JOB FAIR');
  txt(`Cash $${Math.floor(st.money).toLocaleString()}`, W - 46, 52, 6, COL.grn, false, 'right'); // USER-PLAYTEST-FIX — right-aligned
  txt('Hire the Ozark Ambition Corridor\'s finest archetypes.', 46, 54, 5.5, '#a8b4c0', false, 'left'); // canon-safe region name
  if (st.jobOffers.length === 0) refreshJobOffers();
  const { maxScroll } = clampJobFairScroll();
  const scroll = st.jobFairScroll || 0;

  X.save();
  X.beginPath();
  X.rect(34, 66, W - 68, 438);
  X.clip();
  for (let i = 0; i < st.jobOffers.length; i++) {
    const offer = st.jobOffers[i];
    const card = ARCHETYPE_STATS[offer.id];
    const x = 42 + (i % 3) * 225;
    const y = 88 + Math.floor(i / 3) * 180 - scroll; // USER-PLAYTEST-FIX — scrollable rows
    if (y + 150 < 66 || y > 504) continue;
    rect(x, y, 205, 150, 'rgba(0,0,0,0.52)', 8, card.accent, 2);
    rect(x + 12, y + 14, 48, 48, card.color, 8, card.accent, 2);
    txt(card.name.split(' ')[0], x + 36, y + 38, 7, '#111', false);
    txt(card.name, x + 112, y + 20, 6, COL.yel, false);
    txt(`${card.role} • Base ${card.base}`, x + 112, y + 38, 5, COL.cyan, false);
    // USER-PLAYTEST-FIX — stable cached line (was re-rolled every frame = "glitching")
    wrapLines(offer.line || ARCHETYPE_STATS[offer.id].quote, 26).slice(0, 2).forEach((line, idx) => txt(line, x + 102, y + 66 + idx * 13, 4.4, '#b9c6d2', false));
    txt(`Hire $${offer.cost}`, x + 72, y + 116, 7, COL.gold, false);
    if (offer.signingBonus > 0) txt(`+$${offer.signingBonus} bonus`, x + 72, y + 132, 5, COL.grn, false);
    drawButton(x + 118, y + 105, 70, 30, 'HIRE', st.money >= offer.cost, st.money >= offer.cost ? COL.grn : '#666');
  }
  X.restore();

  if (maxScroll > 0) {
    const trackY = 74, trackH = 424;
    const thumbH = Math.max(30, trackH * (424 / (424 + maxScroll)));
    const thumbY = trackY + (trackH - thumbH) * (scroll / maxScroll);
    rect(W - 40, trackY, 6, trackH, 'rgba(255,255,255,0.08)', 3);
    rect(W - 40, thumbY, 6, thumbH, 'rgba(255,215,0,0.75)', 3);
    txt('Mouse wheel / ↑↓ to scroll', W / 2, 512, 4.5, '#8ea2b8', false);
  }

  drawButton(44, H - 46, 160, 28, 'REFRESH $500', st.money >= 500, COL.ora);
  drawButton(W / 2 - 70, H - 46, 140, 28, '← BACK', true, '#888');
}

function drawBench() {
  rect(0, 0, W, H, 'rgba(0,0,0,0.94)');
  panel(26, 18, W - 52, H - 36, '🔄 TEAM BENCH');
  txt('Roster takes the heat. Bench recovers stamina each cleared hole.', W / 2, 52, 6, '#a8b4c0', false);

  txt('ACTIVE ROSTER', 132, 82, 7, COL.grn, false);
  for (let i = 0; i < 4; i++) {
    const id = st.roster[i];
    const x = 40 + i * 176;
    const y = 98;
    rect(x, y, 162, 142, id ? 'rgba(74,222,128,0.08)' : 'rgba(0,0,0,0.4)', 8, id ? COL.grn : '#333', 1);
    if (!id) {
      txt('EMPTY SLOT', x + 81, y + 70, 7, '#555', false);
      continue;
    }
    const card = ARCHETYPE_STATS[id];
    const t = st.teamStats[id] || { stamina: 50, morale: 50 };
    rect(x + 14, y + 16, 46, 46, card.color, 7, card.accent, 2);
    txt(card.name.split(' ')[0], x + 37, y + 39, 6, '#111', false);
    txt(card.name, x + 106, y + 20, 6, COL.yel, false);
    txt(card.role, x + 106, y + 37, 5, COL.cyan, false);
    txt(`STA ${Math.round(t.stamina)}%`, x + 106, y + 58, 5, t.stamina > 50 ? COL.grn : t.stamina > 20 ? COL.ora : COL.red, false);
    txt(`MOR ${Math.round(t.morale)}%`, x + 106, y + 74, 5, t.morale > 50 ? COL.cyan : t.morale > 20 ? COL.ora : COL.red, false);
    rect(x + 76, y + 86, 68, 6, '#333', 3);
    rect(x + 76, y + 86, 68 * t.stamina / 100, 6, t.stamina > 50 ? COL.grn : t.stamina > 20 ? COL.ora : COL.red, 3);
    rect(x + 76, y + 102, 68, 6, '#333', 3);
    rect(x + 76, y + 102, 68 * t.morale / 100, 6, t.morale > 50 ? COL.cyan : t.morale > 20 ? COL.ora : COL.red, 3);
    drawButton(x + 28, y + 116, 106, 20, 'TO BENCH', st.bench.length < 6, COL.ora);
  }

  txt('BENCH', 74, 272, 7, COL.ora, false, 'left');
  for (let i = 0; i < 6; i++) {
    const id = st.bench[i];
    const x = 40 + (i % 3) * 224;
    const y = 288 + Math.floor(i / 3) * 108;
    rect(x, y, 204, 90, id ? 'rgba(255,152,0,0.08)' : 'rgba(0,0,0,0.35)', 8, id ? COL.ora : '#333', 1);
    if (!id) {
      txt('EMPTY BENCH SLOT', x + 102, y + 44, 6, '#444', false);
      continue;
    }
    const card = ARCHETYPE_STATS[id];
    const t = st.teamStats[id] || { stamina: 50, morale: 50 };
    txt(card.name, x + 102, y + 18, 6, COL.yel, false);
    txt(`${card.role} • Base ${card.base}`, x + 102, y + 34, 5, COL.cyan, false);
    txt(`STA ${Math.round(t.stamina)}% • MOR ${Math.round(t.morale)}%`, x + 102, y + 50, 5, '#a8b4c0', false);
    wrapLines(getBenchVoiceLine(id, t), 28).slice(0, 2).forEach((line, idx) => txt(line, x + 102, y + 64 + idx * 10, 3, '#9fb1c1', false));
    drawButton(x + 18, y + 62, 80, 20, 'ACTIVATE', st.roster.length < 4, COL.grn);
    drawButton(x + 108, y + 62, 80, 20, 'FIRE', true, COL.red);
  }
  drawButton(W / 2 - 70, H - 42, 140, 28, '← BACK', true, '#888');
}

function drawTraining() {
  rect(0, 0, W, H, 'rgba(0,0,0,0.94)');
  panel(28, 18, W - 56, H - 36, '🏋️ TRAINING CAMP');
  if (!st.trainingMini) {
    txt('Pick a drill to sharpen your chaos golf fundamentals.', W / 2, 52, 6, '#a8b4c0', false);
    for (let i = 0; i < TRAINING_DRILLS.length; i++) {
      const d = TRAINING_DRILLS[i];
      const x = 80;
      const y = 84 + i * 72;
      const best = st.trainingBest[d.id] || 0;
      rect(x, y, W - 160, 64, 'rgba(0,0,0,0.45)', 8, COL.cyan, 1);
      txt(d.name, W / 2, y + 16, 7, COL.yel, false);
      txt(d.desc, W / 2, y + 32, 5, '#a8b4c0', false);
      txt(`Best ${best}`, W / 2, y + 48, 5, COL.gold, false);
    }
  } else {
    txt(st.trainingDrill.name, W / 2, 52, 9, COL.yel, true);
    txt(`Time ${Math.ceil(st.trainingTimer)}s • Score ${st.trainingScore}`, W / 2, 74, 6, COL.cyan, false);
    drawMiniWindow(MINI_WINDOW_STANDARD, miniDisplayLabel(st.trainingMini, 'TRAINING'), st.trainingMini); // GP-8-EXT / FINAL: ★ cue on reskins
    drawButton(W / 2 - 56, H - 44, 112, 28, 'QUIT DRILL', true, COL.red);
  }
  if (!st.trainingMini) drawButton(W / 2 - 70, H - 42, 140, 28, '← ARCADE', true, '#888'); // USER-PLAYTEST-FIX — camp nests under the arcade
}

function updateTraining(dt) {
  if (!st.trainingMini) return;
  st.trainingTimer -= dt;
  st.trainingMini.update(dt);
  st.trainingScore = st.trainingMini.getScore();
  if (st.trainingTimer <= 0 || st.trainingMini.isDone()) {
    const perf = st.trainingMini.getPerformance();
    const reward = 120 + Math.floor(st.trainingScore * 0.4);
    st.money += reward;
    st.trainingBest[st.trainingDrill.id] = Math.max(st.trainingBest[st.trainingDrill.id] || 0, st.trainingScore);
    const won = perfToScalar(perf) >= 50;
    const flavor = pickFlavor(st.trainingMini.variant || st.trainingMini.id, won);
    applyVariantFactionReward(st.trainingMini, won); // GP-8-EXT / NEXT-STEP-FACTION-REWARDS
    cleanupMini(st.trainingMini);
    st.trainingMini = null;
    addPopup(`Training complete +$${reward}`, W / 2, 170, COL.grn, 12);
    if (flavor) addPopup(flavor, W / 2, 196, won ? COL.cyan : COL.ora, 7);
    saveMeta();
    saveRun();
  }
}

function clickJobFair(mx, my) {
  const scroll = st.jobFairScroll || 0; // USER-PLAYTEST-FIX — hitboxes track the scrolled cards
  for (let i = 0; i < st.jobOffers.length; i++) {
    const x = 42 + (i % 3) * 225;
    const y = 88 + Math.floor(i / 3) * 180 - scroll;
    if (y + 150 < 66 || y > 504) continue;
    if (mx > x + 118 && mx < x + 188 && my > y + 105 && my < y + 135) {
      const offer = st.jobOffers[i];
      hireCharacter(offer.id, offer.cost, offer.signingBonus);
      return;
    }
  }
  if (mx > 44 && mx < 204 && my > H - 46 && my < H - 18) {
    if (st.money >= 500) {
      st.money -= 500;
      refreshJobOffers();
      playClick();
      saveRun();
    } else {
      playFail();
    }
    return;
  }
  if (mx > W / 2 - 70 && mx < W / 2 + 70 && my > H - 46 && my < H - 18) transitionTo('menu');
}

function clickBench(mx, my) {
  for (let i = 0; i < 4; i++) {
    const x = 40 + i * 176;
    const y = 98;
    if (mx > x + 28 && mx < x + 134 && my > y + 116 && my < y + 136) {
      moveRosterToBench(i);
      return;
    }
  }
  for (let i = 0; i < 6; i++) {
    const x = 40 + (i % 3) * 224;
    const y = 288 + Math.floor(i / 3) * 108;
    if (mx > x + 18 && mx < x + 98 && my > y + 62 && my < y + 82) {
      moveBenchToRoster(i);
      return;
    }
    if (mx > x + 108 && mx < x + 188 && my > y + 62 && my < y + 82) {
      fireBenchCharacter(i);
      return;
    }
  }
  if (mx > W / 2 - 70 && mx < W / 2 + 70 && my > H - 42 && my < H - 14) transitionTo('menu');
}

function clickTraining(mx, my) {
  if (!st.trainingMini) {
    // USER-PLAYTEST-FIX — camp is nested under the arcade now; BACK returns there
    if (mx > W / 2 - 70 && mx < W / 2 + 70 && my > H - 42 && my < H - 14) { transitionTo('arcade'); return; }
    for (let i = 0; i < TRAINING_DRILLS.length; i++) {
      const y = 84 + i * 72;
      if (mx > 80 && mx < W - 80 && my > y && my < y + 64) {
        st.trainingDrill = TRAINING_DRILLS[i];
        st.trainingMini = createMinigameInstance(st.trainingDrill.mini);
        st.trainingTimer = 40;
        st.trainingScore = 0;
        playClick();
        return;
      }
    }
  } else {
    const win = MINI_WINDOW_STANDARD;
    if (mx > W / 2 - 56 && mx < W / 2 + 56 && my > H - 44 && my < H - 16) {
      cleanupMini(st.trainingMini);
      st.trainingMini = null;
      playClick();
      return;
    }
    forwardMiniMouse(st.trainingMini, 'click', mx, my, win);
  }
}

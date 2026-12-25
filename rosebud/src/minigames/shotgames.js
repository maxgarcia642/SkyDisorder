// SkyDisorder — The games around a shot: the warm-up before the tee shot, and the review while the ball hangs in the air.

/** The window every cabinet runs in. */
function drawMiniWindow(title, mini) {
  const skin = getMiniWindowSkin(mini), { x, y, w, h, k } = MINI_WINDOW;
  X.save(); X.translate(x, y); X.scale(k, k);
  rect(5, 5, w, h + 18, 'rgba(0,0,0,.45)', 8); rect(-6, -6, w + 12, h + 28, skin.shell, 8, skin.border, 2); rect(0, 0, w, h, skin.fill, 4);
  X.save(); X.beginPath(); X.rect(0, 0, w, h); X.clip(); mini.render(); X.restore(); small(title, w / 2, h + 10, 15, skin.label, 'center'); X.restore();
}

/**
 * Every game that ends comes through here, wherever it was played: it hands out what the reskins do to the factions
 * and finds a line about it. → { engineId, variantId, performance, score 0 … 100, won, line }
 */
function onMinigameResolve(mini, performance = mini.getPerformance()) {
  const score = perfToScalar(performance), won = score >= 50; applyVariantFactionReward(mini, won);
  return { engineId: mini.id, variantId: mini.variant, performance, score, won, line: pickFlavor((won ? WIN_FLAVOR : LOSS_FLAVOR)[mini.variant] ? mini.variant : mini.id, won) };
}

// ── the warm-up ──────────────────────────────────────────────────────────────────────────
const WARMUP_LIFT = 0.06, WARMUP_DRIFT = 2;                                  // at most: share of the distance, degrees off the aim
const warmupText = (g) => `${g.lift >= 0 ? '+' : '−'}${Math.abs(g.lift * 100).toFixed(0)}% distance, ${Math.abs(g.drift) < 0.15 ? 'straight' : `drifts ${Math.abs(g.drift).toFixed(1)}° ${g.drift > 0 ? 'right' : 'left'}`}`;

function startWarmup() {
  const g = st.golf; if (!g || g.warm) return;
  if (consumeOwnedPowerup('skip')) { Object.assign(g, { warm: true, lift: WARMUP_LIFT, drift: 0 }); Golf.tee(); playSuccess(); saveRun(); return; }
  st.pregateMini = createMinigameInstance(chooseGame(getMinigamePool('pregate')), { worldId: st.currentWorld, seconds: Math.max(16, 30 - (st.currentWorld - 1) * 2) }); st.screen = 'pregate'; playClick();
}
/** counts: false when the player walks away from it: nothing gained, nothing lost. */
function finishWarmup(counts = true) {
  const mini = st.pregateMini, g = st.golf; st.pregateMini = null; st.screen = 'playing'; if (!mini) { Golf.tee(); return; }
  if (counts && g) {
    const end = onMinigameResolve(mini), good = clamp((end.score - 50) / 50, -1, 1), side = Math.random() < 0.5 ? 1 : -1;
    Object.assign(g, { warm: true, lift: Math.round(good * WARMUP_LIFT * 100) / 100, drift: good < 0 ? Math.round(-good * side * WARMUP_DRIFT * 10) / 10 : 0 });
    if (end.score >= 80) { adjustStanding('MechanicalCrow', 2); adjustStanding('Vastcart', 2); } else if (end.score < 35) { adjustStanding('PredictiveCompliance', -2); adjustStanding('CommitteeUnnecessarySynergy', -1); }
    if (end.line) sayLine(end.line, end.won ? COL.grn : COL.ora); if (end.won) playSuccess(); else playFail();
  } else if (g) g.warm = true;
  Golf.tee(); saveRun();
}

// ── the review in mid-air ────────────────────────────────────────────────────────────────
const REVIEW_PULL = 6;                                                       // metres the landing moves at most

function startReview() {
  st.chaosMini = createMinigameInstance(chooseGame(getMinigamePool('chaos')), { worldId: st.currentWorld, seconds: Math.max(8, 11 - (st.currentWorld - 1) * 0.4) });
  st.screen = 'chaos'; beep(196, 0.3, 'sawtooth', 0.05);
}
function finishReview(counts = true) {
  const mini = st.chaosMini, { round, hole } = Golf; st.chaosMini = null; st.screen = 'playing'; if (!mini) return;
  if (!counts || !round || round.phase !== 'flight') return;
  const end = onMinigameResolve(mini), s = round.fly.shot, dx = hole.pin.x - s.x, dy = hole.pin.y - s.y, d = Math.hypot(dx, dy) || 1, pull = clamp((end.score - 50) / 40, -1, 1) * REVIEW_PULL, metres = pull > 0 ? Math.min(pull, d) : pull;
  if (Math.abs(metres) > 0.8) { round.nudge(dx / d * metres, dy / d * metres); Golf.say(metres > 0 ? 'REVIEW PASSED' : 'REVIEW FAILED', `${Math.max(1, Math.round(Math.abs(metres) / GolfFlight.YD))} yards ${metres > 0 ? 'closer to the pin' : 'further away'}`, metres > 0 ? COL.grn : COL.red, 2); } else Golf.say('REVIEW CLOSED', 'No findings', COL.cyan, 1.5);
  if (end.score >= 70) { adjustStanding('PredictiveCompliance', 3); adjustStanding('Vastcart', 1); } else if (end.score < 30) { adjustStanding('CoastalShadow', 4); adjustStanding('CommitteeUnnecessarySynergy', 2); adjustStanding('PredictiveCompliance', -2); }
  if (end.line) sayLine(end.line, end.won ? COL.grn : COL.ora);
}

// ── both on the screen ───────────────────────────────────────────────────────────────────
/** The cabinet that is being played, wherever that is. */
function activeMini() { return st.screen === 'pregate' ? st.pregateMini : st.screen === 'chaos' ? st.chaosMini : st.screen === 'training' ? st.trainingMini : st.screen === 'arcade' && st.arcadePhase === 'play' ? st.arcadeMini : null; }

function updateShotGames(dt) {
  if (st.screen === 'pregate') { const m = st.pregateMini; if (m) m.update(dt); if (!m || m.isDone()) finishWarmup(); }
  if (st.screen === 'chaos') { const m = st.chaosMini; if (m) m.update(dt); if (!m || m.isDone()) finishReview(); }
}
/** The course in the background, the window, how much time is left, and how far it is to a pass. */
function drawShotGame(mini, title, below) {
  Golf.backdrop(); rect(0, 0, W, H, 'rgba(8,4,20,.62)'); txt(title, W / 2, 22, 14, COL.yel); drawMiniWindow(miniDisplayLabel(mini, 'GAME'), mini);
  const { x, y, w, h, k } = MINI_WINDOW, wide = w * k, share = mini.left / mini.seconds, score = perfToScalar(mini.getPerformance()) / 100;          // the number the game is judged by, not the rounded one: 49.5 has not passed
  rect(x, y - 38, wide, 8, 'rgba(255,255,255,.15)', 4); rect(x, y - 38, wide * share, 8, share > 0.4 ? COL.cyan : share > 0.2 ? COL.ora : COL.red, 4); small('time', x - 8, y - 34, 16, COL.mute, 'right');
  rect(x, y - 25, wide, 8, 'rgba(255,255,255,.15)', 4); if (score > 0.01) rect(x, y - 25, wide * score, 8, score >= 0.5 ? COL.grn : COL.gold, 4); rect(x + wide / 2 - 1, y - 28, 2, 14, '#fff'); small('score', x - 8, y - 21, 16, COL.mute, 'right'); small(score >= 0.5 ? 'passed' : 'the line passes', x + wide + 8, y - 21, 16, score >= 0.5 ? COL.grn : COL.mute);
  if (mini.announcer) smallWrap(mini.announcer, W / 2, y + h * k + 46, 19, 620, COL.gold, 'center', 2); small(below, W / 2, 530, 18, COL.mute, 'center');
}
function drawPregate() {
  UI.begin(); const m = st.pregateMini; if (!m) { Golf.backdrop(); return; }
  drawShotGame(m, 'WARM-UP', 'A good one adds up to 6% distance. A bad one makes the first ball drift.');
  UI.button(W / 2 - 168, 482, 160, 34, 'LOCK IT IN [L]', () => { finishWarmup(); playClick(); }, { on: true, px: 21, key: 'l' }); UI.button(W / 2 + 8, 482, 160, 34, 'WALK AWAY', () => { finishWarmup(false); playClick(); }, { px: 23, key: 'Escape', color: COL.cyan });   // every other key is the cabinet's
}
function drawChaos() {
  UI.begin(); const m = st.chaosMini; if (!m) { Golf.backdrop(); return; }
  drawShotGame(m, 'BALL PAUSED PENDING REVIEW', 'Pass, and the ball comes down closer to the pin. Fail, and it lands further off.');
  UI.button(W / 2 - 90, 482, 180, 34, 'WAIVE REVIEW', () => { finishReview(false); playClick(); }, { px: 23, key: 'Escape', color: COL.cyan });
}

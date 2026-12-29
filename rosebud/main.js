// SkyDisorder — Wiring: which screen is drawn, what moves, and the loop. Everything else lives in src/.

const DRAW = {
  menu: drawMenu, worldmap: drawWorldMap, jobfair: drawJobFair, bench: drawBench, training: drawTraining, arcade: drawArcade, watch: drawWatch, repo: drawRepo, shop: drawShop,
  settings: drawSettings, said: drawSaid, leaderboard: drawLeaderboard, credits: drawCredits, footnotes: drawFootnoteLedger, playing: Golf.draw, pregate: drawPregate, chaos: drawChaos, paused: drawPaused,
  pitch: drawPitch, review: drawReview, pivot: drawPivot, bureaucracy: drawBureaucracy, spoon_ceremony: drawSpoonCeremony, ipo: drawIPO, epilogue: drawProjectEpilogue, gameover: drawGameOver,
};

// ── from one screen to another ───────────────────────────────────────────────────────────
const AT_ONCE = new Set(['pregate', 'chaos', 'playing', 'paused']);

/** A short fade, except to and from the course. A page that was opened from the pause goes back to the pause. */
function transitionTo(target) {
  if (!Object.hasOwn(DRAW, target)) target = 'menu';                              // a screen there is none of (a tile of an older version, a mistyped name) would leave nothing to press
  if (target === 'menu' && st.returnTo) { target = st.returnTo; st.returnTo = null; }
  if (AT_ONCE.has(target) || AT_ONCE.has(st.screen)) { st.screen = target; clearPopups(); return; }
  st.transition = 0.01; st.transitionDir = 1; st.transitionTarget = target;
}
function updateTransition(dt) {
  if (st.transition <= 0) return;
  st.transition += st.transitionDir * dt * 4.5;
  if (st.transitionDir === 1 && st.transition >= 1) { st.transition = 1; st.transitionDir = -1; if (st.transitionTarget) { st.screen = st.transitionTarget; st.transitionTarget = null; clearPopups(); clearLines(); } }
  else if (st.transitionDir === -1 && st.transition <= 0) st.transition = st.transitionDir = 0;
}

// ── the pause ────────────────────────────────────────────────────────────────────────────
function pauseGame() { if (st.screen !== 'playing') return; Golf.letGo(); st.screen = 'paused'; playClick(); saveRun(); }
function resumeGame() { st.returnTo = null; st.screen = 'playing'; playClick(); if (st.golf) Golf.tee(); }

const CONTROLS = [['SPACE, ENTER or a click', 'swing, stop, hit'], ['LEFT RIGHT, A D or drag', 'turn the aim'], ['UP DOWN, wheel or 1 to 8', 'another club'], ['tap the grass or the map', 'aim there'], ['ESCAPE', 'step back from a backswing']];
function drawPaused() {
  const big = large(), lost = 'NOT SAVED: this browser\'s storage is full or blocked.', kept = 'The run is saved after every shot.', keys = st.settings.hold ? [[CONTROLS[0][0], 'hold, and let go to hit'], ...CONTROLS.slice(1)] : CONTROLS;
  UI.begin(); Golf.backdrop(); rect(0, 0, W, H, 'rgba(8,4,20,.7)'); if (big) { plate(3, 3, W - 6, H - 6, COL.yel, COL.night, 10); largeHead('PAUSED', COL.yel, 22); } else { plate(135, 60, 480, 440, COL.yel, COL.night, 10); txt('PAUSED', W / 2, 94, 22, COL.yel); }
  const visit = (screen) => () => { st.returnTo = 'paused'; playClick(); transitionTo(screen); };
  UI.foot(165, 122, 420, 44, 'RESUME', resumeGame, { on: true, px: 28, key: ' |Enter|Escape' });
  [['MARKET', visit('shop'), 'm'], ['BENCH', visit('bench'), 'b'], ['JOB FAIR', visit('jobfair'), 'j'], ['WORLD MAP', visit('worldmap'), 'w'], ['SETTINGS', visit('settings'), 's'], ['QUIT TO MENU', () => { st.returnTo = null; playClick(); transitionTo('menu'); }, 'q']]
    .forEach(([label, act, key], i) => { const { x, y, w } = UI.at(165 + (i % 2) * 215, 178 + (i >> 1) * 44, 205, 36); UI.button(x, y, w, 36, label, act, { px: 23, key, color: i === 5 ? COL.red : COL.cyan }); });
  keys.forEach(([name, what], i) => { if (big) { UI.pair(name, what, COL.pale, COL.yel, 20); return; } small(name, 165, 334 + i * 24, 20, COL.yel); small(what, 585, 334 + i * 24, 20, COL.pale, 'right'); });
  UI.line(UNSAVED.size ? lost : kept, W / 2, 474, 18, UNSAVED.size ? COL.red : COL.mute, 'center');
}

// ── the loop ─────────────────────────────────────────────────────────────────────────────
function drawScreen(again = false) {
  X.save(); UI.begin(); FLOW.live = false;
  if (st.shake > 0 && !st.settings.calm) X.translate(rand(-st.shake, st.shake), rand(-st.shake, st.shake));
  (DRAW[st.screen] || Golf.draw)();
  if (st.screen === 'playing' && st.ledgerOverlayOpen) drawLedger();
  UI.shut(); UI.ring(); drawFx(); drawBand();
  if (st.transition > 0) { X.globalAlpha = clamp(st.transition, 0, 1); X.fillStyle = COL.bg; X.fillRect(0, 0, W, H); X.globalAlpha = 1; }
  X.restore(); if (!again && FLOW.live && FLOW.at > FLOW.most) drawScreen(true);      // a page that has just become shorter than the place it is scrolled to: nobody sees it beyond its end
}

function updateAll(dt) {
  st.time += dt; updateFx(dt); updateTransition(dt); updateBand(dt); updateArchitectFootnote(dt);
  if (st.screen === 'playing' || st.screen === 'pregate' || st.screen === 'chaos') { Golf.update(dt); updateShotGames(dt); }
  else if (st.screen === 'training') updateTraining(dt); else if (st.screen === 'arcade') updateArcade(dt); else if (st.screen === 'watch') updateWatch(dt);
}

/** A screen that throws is reported once and left after a second and a half, instead of freezing the game. */
let faults = 0;
function gameLoop(ts) {
  requestAnimationFrame(gameLoop);
  const dt = clamp((ts - (st.lastTime || ts)) / 1000, 0, 0.05); st.lastTime = ts;
  X.setTransform(C.width / W, 0, 0, C.height / H, 0, 0); X.globalAlpha = 1;
  try { if (st.screen !== 'paused') updateAll(dt); drawScreen(); faults = 0; }
  catch (err) {
    const { width } = C; C.width = width;                                         // writing it puts the canvas back to its start: what was cut out or drawn larger when it broke must not stay like that
    if (++faults === 1) console.error(`[SkyDisorder] ${st.screen}:`, err);
    if (faults > 90) { faults = 0; Golf.leave(); Object.assign(st, { screen: 'menu', transition: 0, boardOpen: false, ledgerOverlayOpen: false }); }
  }
}
requestAnimationFrame(gameLoop);
setTimeout(Golf.warm, 700);
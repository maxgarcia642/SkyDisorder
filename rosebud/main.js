// =====================================================
// SKYDISORDER — CORPORATE REINVENTION v5.1
// Phase 2: 9 Arcade Minigames + Corporate Satire Layer
// Canvas 2D • buildless • stable implementation
// =====================================================
//
// =============================================================
// CS-9 AUDIT FIXES — applied after partial Phase 4 build
// =============================================================
// FIX A: Added playExplode() stub — was called in landOpponent()
//         but never defined, causing a ReferenceError at runtime.
// FIX B: bureaucracyTimer is NOT in getFreshState(). It is
//         initialised lazily with (st.bureaucracyTimer || 0) + dt
//         which is safe, but it should also be reset in startNewRun
//         for cleanliness. Added explicit reset there.
// FIX C: BUREAUCRACY_EVENTS effects call adjustStanding() but
//         adjustStanding is defined AFTER the array. Moved the
//         array below the function definition so the closures
//         always capture the real function. (No-op at parse time
//         because they are arrow-function closures, but fixes any
//         future hoisting confusion and matches Prompt 02's intent.)
// FIX D: Faction key drift — BUREAUCRACY_EVENTS and PITCH_DECK
//         already use the pre-keystone camelCase keys. Documented
//         here. Prompt 02 (CS-4) will redefine the authoritative
//         key set; these references will be updated then.
// FIX E: DIALOGUE_POOLS.brotherIdleworth uses 'smallTalk' (camelCase).
//         The canonical key per the spec is 'smalltalk' (lowercase).
//         Normalised to lowercase to match the six-key contract
//         that Prompt 11 (GP-1) will fill in.
// FIX F: Pitch, Review, and Pivot overlays were NOT blocking input
//         from passing through to the game layer. Added input-guard
//         in onCanvasClick and keydown handler.
// FIX G: Quarterly Review was never triggered from finishHole().
//         Added maybeTriggerQuarterly() call. Pitch was also never
//         triggered. Added maybeTriggerPitch() call.
// FIX H: 'P' hotkey for Pivot Table and 'L' hotkey for Ledger
//         overlay were unbound. Wired them into the keydown handler.
// FIX I: LEDGER_FLAVOR_POOLS used 'positive'/'negative' keys but
//         pickLedgerFlavor() reads 'up'/'down'. Normalised to up/down.
// FIX J: adjustStanding() ripple applies direct mutation
//         (st.ledger[other] = clamp(...)) instead of a recursive
//         adjustStanding call, which is correct for depth-1 only,
//         but bypasses showLedgerChangePopup for ripple targets.
//         Left intentionally — ripple popups would be noise.
//         Documented for Prompt 06 (CS-5) awareness.

// Screen transition helper — smooth fade between screens
function transitionTo(targetScreen) {
  // Skip transition for gameplay-critical instant switches
  const instant = ['pregate', 'chaos', 'playing', 'paused'];
  if (instant.includes(targetScreen) || instant.includes(st.screen)) {
    st.screen = targetScreen;
    return;
  }
  st.transition = 0.01;
  st.transitionDir = 1;
  st.transitionTarget = targetScreen;
}

function updateTransition(dt) {
  if (st.transition <= 0) return;
  st.transition += st.transitionDir * dt * 4.5; // ~0.22s half-cycle
  if (st.transitionDir === 1 && st.transition >= 1) {
    st.transition = 1;
    st.transitionDir = -1;
    if (st.transitionTarget) {
      st.screen = st.transitionTarget;
      st.transitionTarget = null;
    }
  }
  if (st.transitionDir === -1 && st.transition <= 0) {
    st.transition = 0;
    st.transitionDir = 0;
  }
}

function drawScreen() {
  X.save();
  if (st.shake > 0) X.translate(rand(-st.shake, st.shake), rand(-st.shake, st.shake));
  if (st.screen === 'menu') drawMenu();
  else if (st.screen === 'worldmap') drawWorldMap();
  else if (st.screen === 'jobfair') drawJobFair();
  else if (st.screen === 'bench') drawBench();
  else if (st.screen === 'training') drawTraining();
  else if (st.screen === 'arcade') drawArcade();
  else if (st.screen === 'watch') drawWatch();
  else if (st.screen === 'repo') drawRepo();
  else if (st.screen === 'shop') drawShop();
  else if (st.screen === 'settings') drawSettings();
  else if (st.screen === 'leaderboard') drawLeaderboard();
  else if (st.screen === 'credits') drawCredits();
  else if (st.screen === 'footnotes') drawFootnoteLedger();
  else if (st.screen === 'pregate') drawPregate();
  else if (st.screen === 'chaos') drawChaos();
  else if (st.screen === 'pitch') drawPitch();
  else if (st.screen === 'review') drawReview();
  else if (st.screen === 'pivot') drawPivot();
  else if (st.screen === 'ipo') drawIPO();
  else if (st.screen === 'epilogue') drawProjectEpilogue();
  else if (st.screen === 'bureaucracy') drawBureaucracy();
  else if (st.screen === 'spoon_ceremony') drawSpoonCeremony();
  else if (st.screen === 'gameover') drawGameOver();
  else if (st.screen === 'paused') drawPaused();
  else drawPlaying();
  // CS-6: Ledger overlay drawn on top of the playing screen (not a screen change)
  if (st.screen === 'playing' && st.ledgerOverlayOpen) drawLedger();
  drawFx();
  // GP-1: Architect Footnote overlay
  drawArchitectFootnote();
  // Draw transition overlay
  if (st.transition > 0) {
    X.globalAlpha = st.transition;
    X.fillStyle = '#0a0012';
    X.fillRect(0, 0, W, H);
    X.globalAlpha = 1;
  }
  X.restore();
}

function updateAll(dt) {
  st.time += dt;
  updateFx(dt);
  updateTransition(dt);
  updateArchitectFootnote(dt);
  if (st.screen === 'playing' || st.screen === 'pregate' || st.screen === 'chaos') updateRun(dt);
  if (st.screen === 'training') updateTraining(dt);
  if (st.screen === 'arcade') updateArcade(dt);
  if (st.screen === 'watch') updateWatch(dt);

  // CS-6: drain ledgerPopups so dirty-flags expire and the queue doesn't grow unbounded.
  // Popups are only used for the dirty-flag pulse in drawLedger; they don't render themselves.
  if (st.ledgerPopups.length) {
    for (let i = st.ledgerPopups.length - 1; i >= 0; i--) {
      st.ledgerPopups[i].life -= dt;
      if (st.ledgerPopups[i].life <= 0) st.ledgerPopups.splice(i, 1);
    }
  }
}

// Fix #7 — Pause menu on Escape (already handled in keydown handler)
function pauseGame()  { st.prevScreen = st.screen; st.screen = 'paused'; }

function resumeGame() { st.screen = st.prevScreen || 'playing'; }

function drawPaused() {
  // Draw the underlying screen dimmed
  if (st.prevScreen === 'playing') drawPlaying(true);
  else drawBackground();
  rect(0, 0, W, H, 'rgba(0,0,0,0.75)');
  txt('⏸️ PAUSED', W / 2, H / 2 - 40, 22, COL.yel, true);
  txt('Press ESC to resume', W / 2, H / 2 + 10, 8, COL.cyan, false);
  drawButton(W / 2 - 80, H / 2 + 40, 160, 32, 'RESUME', true, COL.grn, true);
  drawButton(W / 2 - 80, H / 2 + 80, 160, 32, 'QUIT TO MENU', true, COL.red);
}

function gameLoop(ts) {
  const dt = Math.min(0.05, (ts - (st.lastTime || ts)) / 1000);
  st.lastTime = ts;
  if (st.screen !== 'paused') updateAll(dt);
  drawScreen();
  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);

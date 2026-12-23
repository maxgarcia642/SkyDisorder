// SkyDisorder — The arcade: play any of the games on their own.

// USER-PLAYTEST-FIX — the 9 base games PLUS the three GP-8 reskins are now
// playable from the arcade cabinet (12 games, clean 3×4 grid).
const ARCADE_GAME_IDS = ['pong','breakout','catch','flappy','memory','rps','tetris','ttt','twentyforty','tax_shelter_tetris','stealth_mode','pivot_roulette'];

function drawArcade() {
  rect(0, 0, W, H, 'rgba(0,0,0,0.94)');
  panel(28, 18, W - 56, H - 36, '🎮 MINIGAME ARCADE & TRAINING CAMP');
  if (st.arcadePhase === 'select') {
    txt('12 cabinets. Chase high scores or run drills in the camp.', W / 2, 52, 5.5, '#a8b4c0', false);
    const ids = ARCADE_GAME_IDS;
    for (let i = 0; i < ids.length; i++) {
      const id = ids[i];
      const x = 32 + (i % 3) * 230;
      const y = 82 + Math.floor(i / 3) * 86;
      const active = st.arcadeSelection === i;
      const hovered = st.mouseX > x && st.mouseX < x + 210 && st.mouseY > y && st.mouseY < y + 68;
      const highlight = active || hovered;
      const isVariant = GP8_VARIANT_IDS.has(id);
      rect(x, y, 210, 68, active ? 'rgba(255,235,59,0.15)' : hovered ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.4)', 6, highlight ? COL.yel : isVariant ? '#8a6e2a' : '#444', highlight ? 2 : 1);
      txt(`${isVariant ? '★ ' : ''}${MINIGAME_LABELS[id] || id}`, x + 105, y + 24, 5.5, isVariant ? COL.gold : COL.cyan, false);
      txt(`Best ${st.arcadeBest[id] || 0}`, x + 105, y + 48, 5, COL.gold, false);
    }
    // USER-PLAYTEST-FIX — buttons laid out side by side (they used to stack on
    // top of each other, making BACK unclickable).
    drawButton(44, H - 44, 170, 28, '🏋️ TRAINING CAMP', true, COL.ora);
    drawButton(W / 2 - 90, H - 44, 180, 28, 'PLAY SELECTED', true, COL.grn);
    drawButton(W - 184, H - 44, 140, 28, '← BACK', true, '#888');
  } else if (st.arcadePhase === 'play') {
    txt(`${MINIGAME_LABELS[st.arcadeGameId]}`, W / 2, 52, 9, COL.yel, true);
    txt(`Time ${Math.ceil(st.arcadeTimer)}s • Score ${st.arcadeScore}`, W / 2, 74, 6, COL.cyan, false);
    drawMiniWindow(MINI_WINDOW_STANDARD, miniDisplayLabel(st.arcadeMini, 'ARCADE'), st.arcadeMini); // GP-8-EXT / FINAL: ★ cue on reskins
    drawButton(W / 2 - 56, H - 44, 112, 28, 'END GAME', true, COL.red);
  } else {
    txt('RESULTS', W / 2, 72, 12, COL.gold, true);
    txt(`${MINIGAME_LABELS[st.arcadeGameId]}`, W / 2, 108, 8, COL.cyan, false);
    txt(`Final Score ${st.arcadeScore}`, W / 2, 148, 14, COL.grn, true);
    txt(`Best ${st.arcadeBest[st.arcadeGameId] || 0}`, W / 2, 184, 8, COL.gold, false);
    drawButton(W / 2 - 96, 240, 192, 32, 'PLAY AGAIN', true, COL.grn);
    drawButton(W / 2 - 70, H - 44, 140, 28, '← BACK', true, '#888');
  }
}

function updateArcade(dt) {
  if (st.arcadePhase !== 'play' || !st.arcadeMini) return;
  st.arcadeTimer -= dt;
  st.arcadeMini.update(dt);
  st.arcadeScore = st.arcadeMini.getScore();
  if (st.arcadeTimer <= 0 || st.arcadeMini.isDone()) {
    const perf = st.arcadeMini.getPerformance();
    const won = perfToScalar(perf) >= 50;
    const flavor = pickFlavor(st.arcadeMini.variant || st.arcadeMini.id, won);
    applyVariantFactionReward(st.arcadeMini, won); // GP-8-EXT / NEXT-STEP-FACTION-REWARDS
    st.arcadePhase = 'result';
    st.arcadeBest[st.arcadeGameId] = Math.max(st.arcadeBest[st.arcadeGameId] || 0, st.arcadeScore);
    if (flavor) addPopup(flavor, W / 2, 178, won ? COL.grn : COL.ora, 7);
    saveMeta();
  }
}

function clickArcade(mx, my) {
  if (st.arcadePhase === 'select') {
    const ids = ARCADE_GAME_IDS;
    for (let i = 0; i < ids.length; i++) {
      const x = 32 + (i % 3) * 230;
      const y = 82 + Math.floor(i / 3) * 86;
      if (mx > x && mx < x + 210 && my > y && my < y + 68) {
        st.arcadeSelection = i;
        playClick();
        return;
      }
    }
    // USER-PLAYTEST-FIX — three distinct bottom buttons: TRAINING / PLAY / BACK
    if (mx > 44 && mx < 214 && my > H - 44 && my < H - 16) {
      transitionTo('training');
      playClick();
      return;
    }
    if (mx > W / 2 - 90 && mx < W / 2 + 90 && my > H - 44 && my < H - 16) {
      const ids2 = ARCADE_GAME_IDS;
      st.arcadeGameId = ids2[st.arcadeSelection] || 'pong';
      st.arcadeMini = createMinigameInstance(st.arcadeGameId);
      st.arcadePhase = 'play';
      st.arcadeTimer = 45;
      st.arcadeScore = 0;
      playClick();
      return;
    }
    if (mx > W - 184 && mx < W - 44 && my > H - 44 && my < H - 16) {
      cleanupMini(st.arcadeMini);
      st.arcadePhase = 'select';
      st.arcadeMini = null;
      transitionTo('menu');
      return;
    }
    return;
  } else if (st.arcadePhase === 'play') {
    const win = MINI_WINDOW_STANDARD;
    if (mx > W / 2 - 56 && mx < W / 2 + 56 && my > H - 44 && my < H - 16) {
      const perf = st.arcadeMini ? st.arcadeMini.getPerformance() : null;
      const won = perfToScalar(perf) >= 50;
      const flavor = st.arcadeMini ? pickFlavor(st.arcadeMini.variant || st.arcadeMini.id, won) : null;
      if (st.arcadeMini) applyVariantFactionReward(st.arcadeMini, won); // GP-8-EXT / NEXT-STEP-FACTION-REWARDS
      st.arcadePhase = 'result';
      st.arcadeBest[st.arcadeGameId] = Math.max(st.arcadeBest[st.arcadeGameId] || 0, st.arcadeScore);
      if (flavor) addPopup(flavor, W / 2, 178, won ? COL.grn : COL.ora, 7);
      saveMeta();
      playClick();
      return;
    }
    forwardMiniMouse(st.arcadeMini, 'click', mx, my, win);
  } else {
    if (mx > W / 2 - 96 && mx < W / 2 + 96 && my > 240 && my < 272) {
      cleanupMini(st.arcadeMini);
      st.arcadeMini = createMinigameInstance(st.arcadeGameId);
      st.arcadePhase = 'play';
      st.arcadeTimer = 30;
      st.arcadeScore = 0;
      playClick();
      return;
    }
    // USER-PLAYTEST-FIX — BACK only exists on the results screen now (returns to select)
    if (mx > W / 2 - 70 && mx < W / 2 + 70 && my > H - 44 && my < H - 16) {
      cleanupMini(st.arcadeMini);
      st.arcadePhase = 'select';
      st.arcadeMini = null;
      playClick();
    }
  }
}

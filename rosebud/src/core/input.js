// SkyDisorder — Mouse, keys and touch.

function getCanvasPointer(evt) {
  if (!evt || typeof evt.clientX !== 'number' || typeof evt.clientY !== 'number') return null;
  const rect = C.getBoundingClientRect();
  return {
    mx: (evt.clientX - rect.left) * (W / rect.width),
    my: (evt.clientY - rect.top) * (H / rect.height),
    rect,
  };
}

function onCanvasClick(mx, my) {
  ensureAudio();
  // Block clicks during screen transition
  if (st.transition > 0) return;
  if (st.screen === 'paused') {
    if (mx > W / 2 - 80 && mx < W / 2 + 80 && my > H / 2 + 40 && my < H / 2 + 72) { resumeGame(); playClick(); return; }
    if (mx > W / 2 - 80 && mx < W / 2 + 80 && my > H / 2 + 80 && my < H / 2 + 112) { transitionTo('menu'); playClick(); return; }
    return;
  }
  if (st.screen === 'menu') return clickMenu(mx, my);
  if (st.screen === 'worldmap') return clickWorldMap(mx, my);
  if (st.screen === 'playing') return clickPlaying(mx, my);
  if (st.screen === 'pregate') return clickPregate(mx, my);
  if (st.screen === 'chaos') return clickChaos(mx, my);
  if (st.screen === 'pitch') return clickPitch(mx, my);
  if (st.screen === 'review') return clickReview(mx, my);
  if (st.screen === 'pivot') return clickPivot(mx, my);
  if (st.screen === 'ipo') return clickIPO(mx, my);
  if (st.screen === 'bureaucracy') return clickBureaucracy(mx, my);
  if (st.screen === 'spoon_ceremony') return clickSpoonCeremony(mx, my);
  if (st.screen === 'jobfair') return clickJobFair(mx, my);
  if (st.screen === 'bench') return clickBench(mx, my);
  if (st.screen === 'training') return clickTraining(mx, my);
  if (st.screen === 'arcade') return clickArcade(mx, my);
  if (st.screen === 'watch') return clickWatch(mx, my);
  if (st.screen === 'repo') return clickRepo(mx, my);
  if (st.screen === 'shop') return clickShop(mx, my);
  if (st.screen === 'settings') return clickSettings(mx, my);
  if (st.screen === 'footnotes') return clickFootnoteLedger(mx, my);
  if (st.screen === 'leaderboard' || st.screen === 'credits') return clickBackSimple(mx, my);
  if (st.screen === 'epilogue') return clickProjectEpilogue(mx, my);
  if (st.screen === 'gameover') return clickGameOver(mx, my);
}

// Fix #4 — handleMiniKey null guard
function handleMiniInput(evt) {
  if (st.screen === 'pregate' && st.pregateMini && typeof st.pregateMini.handleInput === 'function') st.pregateMini.handleInput(evt);
  else if (st.screen === 'chaos' && st.chaosMini && typeof st.chaosMini.handleInput === 'function') st.chaosMini.handleInput(evt);
  else if (st.screen === 'training' && st.trainingMini && typeof st.trainingMini.handleInput === 'function') st.trainingMini.handleInput(evt);
  else if (st.screen === 'arcade' && st.arcadePhase === 'play' && st.arcadeMini && typeof st.arcadeMini.handleInput === 'function') st.arcadeMini.handleInput(evt);
}

function handleMiniKey(key, down) {
  if (!key) return;
  if (st.screen === 'pregate' && st.pregateMini && typeof st.pregateMini.handleKey === 'function') st.pregateMini.handleKey(key, down);
  else if (st.screen === 'chaos' && st.chaosMini && typeof st.chaosMini.handleKey === 'function') st.chaosMini.handleKey(key, down);
  else if (st.screen === 'training' && st.trainingMini && typeof st.trainingMini.handleKey === 'function') st.trainingMini.handleKey(key, down);
  else if (st.screen === 'arcade' && st.arcadePhase === 'play' && st.arcadeMini && typeof st.arcadeMini.handleKey === 'function') st.arcadeMini.handleKey(key, down);
}

C.addEventListener('click', evt => {
  const p = getCanvasPointer(evt);
  if (!p) return;
  st.mouseX = p.mx;
  st.mouseY = p.my;
  onCanvasClick(p.mx, p.my);
});

C.addEventListener('mousedown', evt => {
  const p = getCanvasPointer(evt);
  if (p) {
    st.mouseX = p.mx;
    st.mouseY = p.my;
  }
  handleMiniInput(evt);
});

C.addEventListener('mousemove', evt => {
  const p = getCanvasPointer(evt);
  if (!p) return;
  st.mouseX = p.mx;
  st.mouseY = p.my;
  handleMiniInput(evt);
  routeMiniMotion(p.mx, p.my);
});

C.addEventListener('wheel', evt => {
  if (st.screen === 'footnotes') {
    evt.preventDefault();
    scrollFootnoteLedger(evt.deltaY);
    return;
  }
  // USER-PLAYTEST-FIX — job fair scrolls too
  if (st.screen === 'jobfair') {
    evt.preventDefault();
    st.jobFairScroll = (st.jobFairScroll || 0) + evt.deltaY;
    clampJobFairScroll();
  }
}, { passive: false });

document.addEventListener('keydown', evt => {
  ensureAudio();
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(evt.key) && st.screen !== 'repo') evt.preventDefault();
  handleMiniInput(evt);
  const items = getMenuItems();
  if (st.screen === 'menu') {
    if (evt.key === 'ArrowUp') { st.menuIndex = (st.menuIndex - 2 + items.length) % items.length; playClick(); }
    if (evt.key === 'ArrowDown') { st.menuIndex = (st.menuIndex + 2) % items.length; playClick(); }
    if (evt.key === 'ArrowLeft') { st.menuIndex = (st.menuIndex - 1 + items.length) % items.length; playClick(); }
    if (evt.key === 'ArrowRight') { st.menuIndex = (st.menuIndex + 1) % items.length; playClick(); }
    if (evt.key === 'f' || evt.key === 'F') {
      const footnoteIndex = items.findIndex(item => item.action === 'footnotes');
      if (footnoteIndex >= 0) {
        st.menuIndex = footnoteIndex;
        playClick();
      }
    }
    if (evt.shiftKey && (evt.key === 'E' || evt.key === 'e')) {
      evt.preventDefault();
      menuAction('preview_epilogue');
      return;
    }
    if (evt.shiftKey && (evt.key === 'S' || evt.key === 's')) {
      evt.preventDefault();
      menuAction('preview_spoon');
      return;
    }
    if (evt.key === 'Enter' || evt.key === ' ') { evt.preventDefault(); menuAction(items[st.menuIndex].action); }
    return;
  }

  // FIX F — overlay screens consume ALL input; nothing passes through to game
  // CS-1: ESC on pitch defers it (onPitchResolved(null) — safe exit)
  if (st.screen === 'pitch') {
    if (evt.key === 'Escape') onPitchResolved(null);
    return;
  }
  if (st.screen === 'review') {
    // CS-2: Enter, Space, or Escape all dismiss the quarterly review cleanly
    if (evt.key === 'Enter' || evt.key === ' ' || evt.key === 'Escape') onQuarterlyResolved();
    return;
  }
  if (st.screen === 'pivot') {
    // CS-3: ESC or P both close the pivot table via the clean exit function
    if (evt.key === 'Escape' || evt.key === 'p' || evt.key === 'P') {
      onPivotResolved(null);
    }
    return;
  }
  if (st.screen === 'ipo') {
    if (evt.key === 'Enter' || evt.key === ' ') clickIPO();
    return;
  }
  if (st.screen === 'epilogue') {
    if (evt.key === 'Enter' || evt.key === ' ' || evt.key === 'Escape') {
      evt.preventDefault();
      clickProjectEpilogue(W / 2, H - 40);
    }
    return;
  }
  if (st.screen === 'bureaucracy') {
    // Bureaucracy events must be resolved by clicking a choice. No ESC skip to force consequences.
    return;
  }
  if (st.screen === 'spoon_ceremony') {
    if (evt.key === 'Enter' || evt.key === ' ' || evt.key === 'Escape') onSpoonCeremonyResolved();
    return;
  }

  // Fix #7 — Pause on Escape from any gameplay screen
  if (st.screen === 'paused') {
    if (evt.key === 'Escape') { resumeGame(); playClick(); return; }
    return;
  }

  if (st.screen === 'playing') {
    // CS-6: Ledger overlay open — ESC and L both close it; nothing else passes through
    if (st.ledgerOverlayOpen) {
      if (evt.key === 'Escape' || evt.key === 'l' || evt.key === 'L') closeLedger();
      return;
    }
    // CS-3: P opens Pivot Table (hotkey source); L opens Ledger overlay
    if (evt.key === 'p' || evt.key === 'P') {
      if (canOpenOverlay()) triggerPivotTable('hotkey');
      return;
    }
    if (evt.key === 'l' || evt.key === 'L') {
      if (canOpenOverlay()) { st.ledgerOverlayOpen = true; playClick(); }
      return;
    }
    if (evt.key === 'Escape') { pauseGame(); playClick(); return; }
    if (evt.key === '1') { st.club = 'Driver'; playClick(); return; }
    if (evt.key === '2') { st.club = 'Iron'; playClick(); return; }
    if (evt.key === '3') { st.club = 'Putter'; playClick(); return; }
    if (st.boardOpen && (evt.key === 'Enter' || evt.key === ' ')) { st.boardOpen = false; playClick(); return; }
    if ((evt.key === ' ' || evt.key === 'Enter') && !st.ballFlying && !st.boardOpen) {
      evt.preventDefault();
      if (st.swingPhase === 'ready') startPregate();
      else if (st.swingPhase === 'power') { st.swingPhase = 'accuracy'; st.dir = 1; playClick(); }
      else if (st.swingPhase === 'accuracy') { st.swingPhase = 'swinging'; st.swingAnim = 0; playClick(); }
    }
    return;
  }

  if (st.screen === 'worldmap') {
    if (evt.key === 'Escape') transitionTo('menu');
    if (evt.key >= '1' && evt.key <= '8') {
      const num = parseInt(evt.key, 10);
      if (num <= st.strategyOffers.length) applyStrategyOffer(num - 1);
      else enterWorld(num);
    }
    return;
  }

  if (st.screen === 'watch' && evt.key === 'Escape') { transitionTo('menu'); playClick(); return; }
  if (st.screen === 'jobfair') {
    if (evt.key === 'Escape') { transitionTo('menu'); playClick(); return; }
    // USER-PLAYTEST-FIX — keyboard scrolling for the fair
    if (evt.key === 'ArrowUp') { st.jobFairScroll = (st.jobFairScroll || 0) - 90; clampJobFairScroll(); return; }
    if (evt.key === 'ArrowDown') { st.jobFairScroll = (st.jobFairScroll || 0) + 90; clampJobFairScroll(); return; }
    return;
  }
  if (st.screen === 'bench' && evt.key === 'Escape') { transitionTo('menu'); playClick(); return; }
  if (st.screen === 'training' && evt.key === 'Escape') {
    if (st.trainingMini) {
      cleanupMini(st.trainingMini);
      st.trainingMini = null;
    }
    else transitionTo('arcade'); // USER-PLAYTEST-FIX — camp lives under the arcade
    playClick();
    return;
  }
  if (st.screen === 'arcade' && evt.key === 'Escape') {
    if (st.arcadePhase === 'play') st.arcadePhase = 'result';
    else {
      cleanupMini(st.arcadeMini);
      transitionTo('menu');
    }
    playClick();
    return;
  }
  // CS-7: gameover ceremony key handling — any key advances phases; ESC skips to menu
  if (st.screen === 'gameover') {
    if (evt.key === 'Escape') {
      transitionTo('menu'); refreshMenuContinueState(); playClick();
    } else if (evt.key === 'Enter' || evt.key === ' ') {
      evt.preventDefault();
      clickGameOver(W / 2, H / 2); // simulate centre click to advance phase
    }
    return;
  }
  if (st.screen === 'footnotes') {
    if (evt.key === 'Escape') {
      transitionTo('menu');
      playClick();
      return;
    }
    if (evt.key === 'ArrowUp') {
      evt.preventDefault();
      scrollFootnoteLedger(-64);
      playClick();
      return;
    }
    if (evt.key === 'ArrowDown') {
      evt.preventDefault();
      scrollFootnoteLedger(64);
      playClick();
      return;
    }
    if (evt.key === 'Home') {
      evt.preventDefault();
      st.footnoteLedgerScroll = 0;
      clearFootnoteLedgerFocus();
      playClick();
      return;
    }
    if (evt.key === 'End') {
      evt.preventDefault();
      focusLatestArchitectFootnote();
      playClick();
      return;
    }
    if (evt.key === 'Enter' || evt.key === ' ') {
      evt.preventDefault();
      if (st.footnoteLedgerFocusId != null) {
        const didMarkRead = markArchitectFootnoteRead(st.footnoteLedgerFocusId);
        clearFootnoteLedgerFocus();
        const focused = focusLatestUnreadArchitectFootnote() || focusLatestArchitectFootnote();
        if (didMarkRead || focused) playClick();
      }
      return;
    }
    if (evt.key === 'l' || evt.key === 'L') {
      evt.preventDefault();
      const focused = focusLatestUnreadArchitectFootnote() || focusLatestArchitectFootnote();
      if (focused) playClick();
      return;
    }
    return;
  }

  if ((st.screen === 'leaderboard' || st.screen === 'credits' || st.screen === 'repo' || st.screen === 'shop' || st.screen === 'settings') && evt.key === 'Escape') {
    transitionTo('menu');
    playClick();
    return;
  }

  handleMiniKey(evt.key, true);
});

document.addEventListener('keyup', evt => {
  handleMiniKey(evt.key, false);
  handleMiniInput(evt);
});

// Fix #6 — Touch support on main canvas
let touchStart = null;
C.addEventListener('touchstart', (e) => {
  e.preventDefault();
  ensureAudio();
  const t = e.touches[0];
  const synthetic = { type: 'mousedown', clientX: t.clientX, clientY: t.clientY, key: null };
  const p = getCanvasPointer(synthetic);
  if (!p) return;
  touchStart = { x: t.clientX, y: t.clientY, t: performance.now(), mx: p.mx, my: p.my };
  st.mouseX = p.mx;
  st.mouseY = p.my;

  handleMiniInput(synthetic);

  // route touch as click for most screens
  onCanvasClick(p.mx, p.my);
}, { passive: false });

C.addEventListener('touchmove', (e) => {
  e.preventDefault();
  const t = e.touches[0];
  const synthetic = { type: 'mousemove', clientX: t.clientX, clientY: t.clientY, key: null };
  const p = getCanvasPointer(synthetic);
  if (!p) return;
  st.mouseX = p.mx;
  st.mouseY = p.my;

  handleMiniInput(synthetic);
  routeMiniMotion(p.mx, p.my);
}, { passive: false });

C.addEventListener('touchend', (e) => {
  e.preventDefault();
  touchStart = null;
}, { passive: false });

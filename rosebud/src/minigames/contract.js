// SkyDisorder — What every arcade game has to offer, which one comes next, and the window it runs in.

function getMinigamePool(phase) {
  const world = getWorld();
  if (phase === 'pregate') {
    const p2pool = getWorldMinigamePool(world.id);
    return p2pool.length ? p2pool : world.pregate;
  }
  return world.chaos;
}

function chooseGame(pool) {
  const picked = pool[Math.floor(Math.random() * pool.length)];
  // GP-8-EXT / POLISH: gate variants behind a single tunable chance. If the
  // pool hands us a reskin but the roll fails, fall back to its plain base game
  // so VARIANT_SPAWN_CHANCE is the one real knob controlling reskin frequency.
  if (GP8_VARIANT_IDS.has(picked)) {
    if (Math.random() < VARIANT_SPAWN_CHANCE) {
      // A variant genuinely spawns — announce it once so the player notices.
      if (!_variantAnnouncedOnce && typeof addPopup === 'function') {
        _variantAnnouncedOnce = true;
        // GP-8-EXT / FINAL: clearer, more archaic announcer beat so players notice the reskin.
        addPopup('⚠ A REBRAND is upon thee — same toil, freshly monetised.', W / 2, 104, COL.gold, 7, 4.0);
      }
      return picked;
    }
    return MINIGAME_ALIAS[picked] || picked; // degrade to base game
  }
  return picked;
}

// GP-8-EXT / FINAL: title for a minigame window. If the instance is an active
// GP-8 reskin, show the variant label with a ★ cue so the player can see, at a
// glance, that they are in a rebranded minigame; otherwise the plain base title.
function miniDisplayLabel(mini, fallback) {
  if (!mini) return fallback;
  if (mini.variant && GP8_VARIANT_IDS.has(mini.variant)) {
    return '★ ' + (MINIGAME_LABELS[mini.variant] || mini.label || fallback);
  }
  return MINIGAME_LABELS[mini.id] || fallback;
}

const MINIGAME_LABELS = {
  pong:        'Vastcart Vendor Defense',
  breakout:    'Algorithmic Prior Auth',
  catch:       'Forgeharvest Yield Sorting',
  flappy:      'Mechanical Crow Navigation',
  memory:      'Predictive Ledger Audit',
  rps:         'Coastal Shadow Term Sheet',
  tetris:      'Synergy Reorganization',
  ttt:         'Stealth Founder Vibe Check',
  twentyforty: 'Fractional Token Merger',
  // Variants (GP-8)
  tax_shelter_tetris: 'Tax Shelter Tetris',
  stealth_mode:        'Stealth Mode Memory',
  pivot_roulette:      'Pivot Roulette',
  // Legacy labels for backward compat
  reactionTimer: 'Deploy Reaction',
  nuggetCatcher: 'Yield Catcher',
  passwordMemory: 'Predictive Audit',
  customerPong: 'Vendor Pong',
  bugWhacker: 'Bug Whacker',
  deployReaction: 'Sweet Spot',
  officeFrogger: 'Office Frogger',
  meetingRunner: 'Meeting Runner',
};

// Legacy alias mapping
const MINIGAME_ALIAS = {
  reactionTimer: 'pong',
  nuggetCatcher: 'catch',
  passwordMemory: 'memory',
  customerPong: 'pong',
  bugWhacker: 'breakout',
  deployReaction: 'pong',
  officeFrogger: 'flappy',
  meetingRunner: 'pong',
  forkliftFrenzy: 'pong',
  droneFlappy: 'flappy',
  scopeSnake: 'tetris',
  emailInvaders: 'breakout',
  orgTetris: 'tetris',
  kpiBreakout: 'breakout',
  priorAuthChase: 'flappy',
  budgetAsteroids: 'breakout',
  pitchDeckSlider: 'twentyforty',
  // Variants (GP-8)
  tax_shelter_tetris: 'tetris',
  stealth_mode:        'memory',
  pivot_roulette:      'rps',
};

// GP-8: Minigame Variant Configurations
const MINIGAME_VARIANTS_CONFIG = {
  tax_shelter_tetris: {
    depts: ['LOSS', 'VOID', 'EXP', 'DEBT', 'SHELL', 'K-1', 'W-2'],
    skin: 'breakout', // reuse breakout colors
    archetype: 'sirWastrel'
  },
  stealth_mode: {
    pairs: ['Busywork', 'Deep Focus', 'Pre-Launch', 'Silent Audit', 'Shadow Task', 'Unseen KPI', 'Dark Vibe', 'Quiet Win'],
    skin: 'memory',
    archetype: 'brotherIdleworth'
  },
  pivot_roulette: {
    choices: [
      { id: 'rock', label: 'AI DIRT', beats: 'scissors' },
      { id: 'paper', label: 'CRYPTO', beats: 'rock' },
      { id: 'scissors', label: 'SAAS', beats: 'paper' }
    ],
    skin: 'rps',
    archetype: 'pivotAddict'
  }
};

function createMinigameInstance(id, ctx = {}) {
  // Resolve legacy IDs to Phase 2 IDs
  const resolved = MINIGAME_ALIAS[id] || id;
  const builders = {
    pong: buildPong, breakout: buildBreakout, catch: buildCatch,
    flappy: buildFlappy, memory: buildMemory, rps: buildRps,
    tetris: buildTetris, ttt: buildTtt, twentyforty: buildTwentyForty
  };
  const builder = builders[resolved];
  if (!builder) {
    console.warn('[minigame] unknown id', id, 'falling back to pong');
    return builders.pong(ctx);
  }
  
  // Pass the original ID as the variant in the context
  const minigameCtx = { ...ctx, variant: id };
  const inst = builder(minigameCtx);
  inst.id = resolved;
  inst.variant = id;
  inst.label = MINIGAME_LABELS[id] || MINIGAME_LABELS[resolved] || id;
  inst._startedAt = performance.now();
  inst._announcer = pickAnnouncerQuip(id, ctx.worldId || st.currentWorld);
  inst._timerVariantIdx = Math.floor(Math.random() * TIMER_VARIATIONS.length);
  return inst;
}

const KAREN_NAMES = [
  'Lady Synergy','Sister Metrics','Goodwife Forms',
  'The Regional Assessor','Magistrate Adjunct',
  'Compliance Observer','Audit Prefect','Vastcart Monitor'
];

function getActiveMini() {
  return st.pregateMini || st.chaosMini || st.trainingMini || st.arcadeMini;
}

function getActiveMiniWindow() {
  if (st.screen === SCREEN.PREGATE) return st.pregateWindow || MINI_WINDOW_STANDARD;
  if (st.screen === SCREEN.CHAOS) return st.chaosWindow || MINI_WINDOW_CHAOS;
  if (st.screen === SCREEN.TRAINING && st.trainingMini) return MINI_WINDOW_STANDARD;
  if (st.screen === SCREEN.ARCADE && st.arcadePhase === 'play' && st.arcadeMini) return MINI_WINDOW_STANDARD;
  return MINI_WINDOW_STANDARD;
}

function getMiniPointer(evt, fallbackWin = null) {
  const pointer = getCanvasPointer(evt);
  if (!pointer) return null;
  const win = fallbackWin || getActiveMiniWindow();
  return {
    mx: pointer.mx,
    my: pointer.my,
    x: pointer.mx - win.x,
    y: pointer.my - win.y,
    win,
  };
}

function getMiniWindowSkin(mini) {
  if (!mini) return MINI_WINDOW_SKINS.default;
  return MINI_WINDOW_SKINS[mini.variant] || MINI_WINDOW_SKINS[mini.id] || MINI_WINDOW_SKINS.default;
}

function cleanupMini(mini) {
  if (mini && typeof mini.cleanup === 'function') mini.cleanup();
}

function routeMiniMotion(mx, my) {
  if (st.screen === 'pregate') return forwardMiniMouse(st.pregateMini, 'move', mx, my, st.pregateWindow);
  if (st.screen === 'chaos') return forwardMiniMouse(st.chaosMini, 'move', mx, my, st.chaosWindow);
  if (st.screen === 'training') return forwardMiniMouse(st.trainingMini, 'move', mx, my, MINI_WINDOW_STANDARD);
  if (st.screen === 'arcade' && st.arcadePhase === 'play') return forwardMiniMouse(st.arcadeMini, 'move', mx, my, MINI_WINDOW_STANDARD);
  return false;
}

function forwardMiniMouse(mini, mode, mx, my, win) {
  if (!mini || typeof mini.handleMouse !== 'function') return false;
  const activeWin = win || getActiveMiniWindow();
  if (mx < activeWin.x || mx > activeWin.x + activeWin.w || my < activeWin.y || my > activeWin.y + activeWin.h) return false;
  mini.handleMouse(mode, mx - activeWin.x, my - activeWin.y);
  return true;
}

// Fix: use stable index instead of Math.random() per frame (caused flickering)
function drawCorporateTimer(a, b, c, d, e, f) {
  let ctx = X;
  let x = 0;
  let y = 0;
  let w = 300;
  let elapsed = 0;
  let timerMs = 0;
  let variantIdx = null;

  if (a && typeof a.fillText === 'function') {
    ctx = a;
    x = b || 0;
    y = c || 0;
    w = d || 300;
    elapsed = e || 0;
    timerMs = f || 0;
    const mini = getActiveMini();
    variantIdx = mini && typeof mini._timerVariantIdx === 'number' ? mini._timerVariantIdx : 0;
  } else {
    x = a || 0;
    timerMs = b || 0;
    w = c || 300;
    variantIdx = d;
  }

  const msRemaining = timerMs > 0 ? Math.max(0, timerMs - elapsed) : Math.max(0, b || 0);
  const sec = Math.max(0, Math.ceil(msRemaining / 1000));
  const idx = ((variantIdx != null ? variantIdx : 0) + TIMER_VARIATIONS.length) % TIMER_VARIATIONS.length;
  const text = TIMER_VARIATIONS[idx].replace('{X}', sec);

  ctx.fillStyle = sec <= 5 ? '#f33' : '#ff0';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'right';
  ctx.fillText(text, x + w - 6, y + 14);
  ctx.textAlign = 'left';
}

// Helper: map raw 0-100 score to contract performance
function scoreToPerformance(score100) {
  const s = clamp(score100, 0, 100);
  return {
    angleDeviation: clamp((50 - s) * 0.5, -25, 25),
    powerBoost: clamp((s - 50) * 0.006, -0.30, 0.30),
    chaosFactor: clamp((100 - s) / 100, 0, 1)
  };
}

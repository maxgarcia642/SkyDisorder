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
  tax_shelter_tetris: 'Tax Shelter Stacker',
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

/** ctx: { worldId, seconds }: which world's pace, and how much time there is at most. An older name leads to the game it became. */
function createMinigameInstance(id, ctx = {}) {
  const build = { pong: buildPong, breakout: buildBreakout, catch: buildCatch, flappy: buildFlappy, memory: buildMemory, rps: buildRps, tetris: buildTetris, ttt: buildTtt, twentyforty: buildTwentyForty };
  const engine = build[id] ? id : MINIGAME_ALIAS[id]; if (!engine) { console.warn('[minigame] unknown id', id, 'falling back to pong'); return createMinigameInstance('pong', ctx); }
  return Object.assign(build[engine]({ ...ctx, variant: id }), { id: engine, variant: id, label: MINIGAME_LABELS[id] || MINIGAME_LABELS[engine], announcer: pickAnnouncerQuip(QUIPS[id] ? id : engine), clock: pickRandom(TIMER_VARIATIONS) });
}

const KAREN_NAMES = [
  'Lady Synergy','Sister Metrics','Goodwife Forms',
  'The Regional Assessor','Magistrate Adjunct',
  'Compliance Observer','Audit Prefect','Vastcart Monitor'
];

/** A click or touch in the cabinet's own coordinates. */
function getMiniPointer(evt) {
  const p = getCanvasPointer(evt), { x, y, k } = miniWindow();
  return p && { x: (p.mx - x) / k, y: (p.my - y) / k };
}

function getMiniWindowSkin(mini) {
  if (!mini) return MINI_WINDOW_SKINS.default;
  return MINI_WINDOW_SKINS[mini.variant] || MINI_WINDOW_SKINS[mini.id] || MINI_WINDOW_SKINS.default;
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

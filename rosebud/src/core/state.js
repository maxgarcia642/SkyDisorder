// SkyDisorder — The state of the game: what is kept between runs (meta) and the run itself (st).

function clonePowerups() {
  return POWERUPS.map(item => ({ ...item }));
}

function cloneEquipment() {
  return EQUIPMENT.map(item => ({ ...item }));
}

function getMetaDefaults() {
  return {
    unlockedWorlds: [1],
    leaderboard: [],
    trainingBest: {},
    arcadeBest: {},
    wealth: 0,
    settings: { music: true, sfx: true },
    uploadedRepos: [],
    discovered: { sponsors: [], competitors: [], hires: [] },
    touchOnboardingShown: false,
  };
}

function getFreshState() {
  return {
    screen: 'menu',
    menuIndex: 0,
    mouseX: W / 2,
    mouseY: H / 2,
    time: 0,
    lastTime: 0,
    shake: 0,
    autosaveTimer: 0,
    popups: [],
    particles: [],
    marqueeIndex: 0,
    runActive: false,
    continueAvailable: false,

    money: 5000,
    score: 0,
    totalStrokes: 0,
    totalMoneyEarned: 0,
    totalScoreEarned: 0,
    strikes: 0,
    maxStrikes: 3,
    streak: 0,
    burnRate: 500,
    runway: 24,
    valuation: 10000,
    equity: 100,
    funding: 0,
    ventureDebt: {
      active: false,
      principal: 0,
      rate: 0,
      originationQuarter: null,
      dueQuarter: null
    },

    totalHolesCleared: 0,
    currentWorld: 1,
    worldsUnlocked: [1],
    worldProgress: {},
    holeInWorld: 1,

    caddy: CADDIES[0],
    sponsors: DEFAULT_SPONSORS.map(v => ({ ...v })),
    competitors: DEFAULT_COMPETITORS.map(v => ({ ...v })),
    uploadedRepos: [],
    discovered: { sponsors: [], competitors: [], hires: [] },
    touchOnboardingShown: false,

    roster: [],
    bench: [],
    teamStats: {},
    jobOffers: [],
    jobFairScroll: 0, // USER-PLAYTEST-FIX — job fair scroll offset
    selectedBench: null,

    powerups: clonePowerups(),
    equipment: cloneEquipment(),

    swingPhase: 'ready',
    power: 0,
    acc: 50,
    dir: 1,
    windX: 0,
    club: 'Iron',
    swingAnim: 0,

    ballX: 150,
    ballY: 350,
    ballZ: 0,
    ballVX: 0,
    ballVY: 0,
    ballVZ: 0,
    ballFlying: false,
    ballSpin: 0,

    oppX: 150,
    oppY: 360,
    oppZ: 0,
    oppVX: 0,
    oppVY: 0,
    oppVZ: 0,
    oppFlying: false,
    oppSpin: 0,
    oppStrokes: 0,
    oppTimer: 2.0 + Math.random(),
    oppFinished: false,
    oppFinalStrokes: 0,

    camX: 0,
    camY: 0,

    prevScreen: null,

    pregateActive: false,
    pregateMini: null,
    pregateModifier: null,
    pregateTimer: 0,
    pregateWindow: { ...MINI_WINDOW_STANDARD },

    ipoIndex: 0,
    ipoFactions: [],
    ipoComplete: false,

    chaosActive: false,
    chaosMini: null,
    chaosTimer: 0,
    chaosLandingMod: { x: 0, y: 0 },
    chaosWindow: { ...MINI_WINDOW_CHAOS },

    boardMessage: '',
    boardOpen: false,
    boardImpact: null,

    quarter: 1,
    quarterProgress: 0,
    quarterGoal: 3,
    reputation: 52,
    hype: 46,
    compliance: 58,
    auditRisk: 12,
    strategyOffers: [],
    activeInitiatives: [],
    milestones: {},
    storyLog: ['The founders promised disciplined growth and immediately bought fog machines for the launch deck.'],

    trainingSelection: 0,
    trainingMini: null,
    trainingDrill: null,
    trainingTimer: 0,
    trainingScore: 0,
    trainingBest: {},

    arcadeSelection: 0,
    arcadePhase: 'select',
    arcadeGameId: null,
    arcadeMini: null,
    arcadeTimer: 0,
    arcadeScore: 0,
    arcadeBest: {},

    watch: null,

    repoStatus: '',
    shopTab: 'powerups',

    settings: { music: true, sfx: true },
    leaderboard: [],
    wealth: 0,
    // CS-4 FROZEN KEYS — must match FACTIONS object exactly
    ledger: {
      Vastcart: 0, Forgeharvest: 0, MechanicalCrow: 0, CoastalShadow: 0,
      FarmableFractions: 0, PredictiveCompliance: 0, AlgorithmicApprovals: 0,
      CursorSpectacles: 0, MigratoryFounders: 0,
      NativeHollows: 10, // player starts with a little goodwill from the locals
      CommitteeUnnecessarySynergy: 0
    },
    ledgerPopups: [],
    ledgerOverlayOpen: false,
    // CS-6 crisis tracking: set of faction keys currently in Blood Feud territory.
    // Prevents re-firing the crisis popup on every subsequent adjustStanding call.
    ledgerCrisisActive: {},
    // FIX B — bureaucracyTimer explicitly in state so resets on new run
    bureaucracyTimer: 0,
    // Phase 4 overlay tracking
    pitchShownForHole: {},   // { [holeNum]: true } — idempotency guard
    quarterlyShownForHole: {}, // { [holeNum]: true } — idempotency guard
    consecutiveLosses: 0,      // pivot crisis counter
    consecutiveDeclines: 0,    // spoon tracker for declining pitches
    everTookDebt: false,       // GP-1: Track if debt was ever utilized
    pivotCrisisLatched: false, // prevents re-opening pivot mid-crisis
    pivotSource: null,         // 'hotkey' | 'crisis' — set by triggerPivotTable
    pivotHistory: [],          // [{ id, hole, source }] — CS-8 persists this
    currentPitch: null,
    currentReviewTemplate: null,
    currentReviewVoiceLine: null,
    currentReviewDebtLine: null,
    currentBureaucracyEvent: null, // GP-2: active choice-based bureaucracy event
    lastQuarterDebtEvent: null,
    lastQuarterDebtEventQuarter: null,
    // CS-8 v4 locked sub-objects — initialised empty for new runs
    footnoteState: { unlocked: [], unread: [] }, // GP-1: Architect footnote IDs unlocked this run
    currentFootnote: null,                        // GP-1: Active Architect footnote object
    footnoteTimer: 0,                             // GP-1: Time remaining for current footnote display
    footnoteLedgerScroll: 0,                      // Narrative UI: scroll offset for the footnote ledger
    footnoteLedgerFocusId: null,                  // Narrative UI: focused ledger entry for deliberate reading
    spoonState:    { awarded: [], count: 0 }, // GP-5: Ceremonial Spoon award tracking
    // pivotState is derived from pivotHistory at save time; no separate live field needed
    // CS-7: endgame political ceremony
    gameOverCeremony: null,  // set by computeCeremony() in endRun()
    ceremonyPhase: 0,        // 0=stats  1=ledger summary  2=identity verdict
    liquidationSummary: null, // { principal, interest, flavor }
    previewOverlay: null, // 'epilogue' | 'spoon' for menu-only visual inspection shortcuts
    // Screen transition
    transition: 0,        // 0 = no transition, >0 = fade progress (0→1→0)
    transitionDir: 0,     // 1 = fading out, -1 = fading in
    transitionTarget: null,
  };
}

function loadMeta() {
  const merged = { ...getMetaDefaults(), ...(safeGet(META_KEY) || {}) };
  if (!Array.isArray(merged.unlockedWorlds) || merged.unlockedWorlds.length === 0) merged.unlockedWorlds = [1];
  if (!Array.isArray(merged.leaderboard)) merged.leaderboard = [];
  if (!merged.trainingBest) merged.trainingBest = {};
  if (!merged.arcadeBest) merged.arcadeBest = {};
  if (!merged.settings) merged.settings = { music: true, sfx: true };
  if (!merged.discovered) merged.discovered = { sponsors: [], competitors: [], hires: [] };
  if (!Array.isArray(merged.uploadedRepos)) merged.uploadedRepos = [];
  merged.touchOnboardingShown = !!merged.touchOnboardingShown;
  return merged;
}

function saveMeta() {
  meta.unlockedWorlds = [...new Set(st.worldsUnlocked)].sort((a, b) => a - b);
  meta.leaderboard = st.leaderboard.slice(0, 12);
  meta.trainingBest = { ...st.trainingBest };
  meta.arcadeBest = { ...st.arcadeBest };
  meta.settings = { ...st.settings };
  meta.wealth = st.wealth;
  meta.uploadedRepos = st.uploadedRepos.map(r => ({ ...r }));
  meta.discovered = {
    sponsors: st.discovered.sponsors.map(v => ({ ...v })),
    competitors: st.discovered.competitors.map(v => ({ ...v })),
    hires: st.discovered.hires.map(v => ({ ...v })),
  };
  meta.touchOnboardingShown = !!st.touchOnboardingShown;
  safeSet(META_KEY, meta);
}

function applyMetaToState() {
  st.worldsUnlocked = [...new Set(meta.unlockedWorlds)].sort((a, b) => a - b);
  st.leaderboard = meta.leaderboard.slice();
  st.trainingBest = { ...meta.trainingBest };
  st.arcadeBest = { ...meta.arcadeBest };
  st.settings = { ...meta.settings };
  st.wealth = meta.wealth || 0;
  st.uploadedRepos = meta.uploadedRepos.map(v => ({ ...v }));
  st.discovered = {
    sponsors: meta.discovered.sponsors.map(v => ({ ...v })),
    competitors: meta.discovered.competitors.map(v => ({ ...v })),
    hires: meta.discovered.hires.map(v => ({ ...v })),
  };
  st.touchOnboardingShown = !!meta.touchOnboardingShown;
  st.sponsors.push(...st.discovered.sponsors);
  st.competitors.push(...st.discovered.competitors);
}

let meta = loadMeta();
let st = getFreshState();
applyMetaToState();
refreshMenuContinueState();

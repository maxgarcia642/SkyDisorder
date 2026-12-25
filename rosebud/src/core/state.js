// SkyDisorder — The state of the game: what is kept between runs (meta) and the run itself (st).

function clonePowerups() {
  return POWERUPS.map(item => ({ ...item }));
}

function cloneEquipment() {
  return EQUIPMENT.map(item => ({ ...item }));
}

/** What a player gets who has not set anything here: less motion and stronger colours at once, if the system is already told to. */
function defaultSettings() {
  const asks = (query) => !!(window.matchMedia && window.matchMedia(query).matches);
  return { music: true, sfx: true, steady: false, calm: asks('(prefers-reduced-motion: reduce)'), slowText: false, large: false, contrast: asks('(prefers-contrast: more)'), hold: false, level: 'normal', skipGames: false };
}
/** The settings out of a save. What is missing or damaged gets its usual value, and what only a later version knows is kept for it. */
function soundSettings(saved) {
  const usual = defaultSettings(), out = { ...usual, ...(saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {}) };
  for (const key of Object.keys(usual)) if (typeof out[key] !== typeof usual[key]) out[key] = usual[key];
  if (!Object.hasOwn(LEVELS, out.level)) out.level = usual.level; return out;
}
function getMetaDefaults() {
  return {
    unlockedWorlds: [1],
    leaderboard: [],
    trainingBest: {},
    arcadeBest: {},
    wealth: 0,
    settings: defaultSettings(),
    uploadedRepos: [],
    discovered: { sponsors: [], competitors: [], hires: [] },
    touchOnboardingShown: false,
  };
}

function getFreshState() {
  return {
    screen: 'menu',
    menuIndex: 0,
    mouseX: -99,                                // nowhere until it has moved: whoever plays without a mouse sees nothing lit
    mouseY: -99,
    time: 0,
    lastTime: 0,
    shake: 0,
    popups: [],
    particles: [],
    runActive: false,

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

    powerups: clonePowerups(),
    equipment: cloneEquipment(),


    // the golf: the hole being played (see golf/play.js), holes left behind in other worlds, and the run's card
    golf: null,
    parked: {},
    toPar: 0,
    card: [],
    waterHits: 0,
    sandHits: 0,

    // the two games around a shot
    pregateMini: null,
    chaosMini: null,

    strategyAt: -1,         // the hole count at which the board last chose a strategy
    oncePerHole: {},        // see firstThisHole()
    wentPublic: false,
    returnTo: null,         // where a page that was opened from the course goes back to
    menuSure: 0,            // until when a second click on NEW RUN counts as sure
    pivotPick: 0,
    lastPitch: null,
    lastLetter: null,

    ipoIndex: 0,
    ipoFactions: [],
    ipoComplete: false,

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

    trainingMini: null,
    trainingDrill: null,
    trainingBest: {},

    arcadeSelection: 0,
    arcadePhase: 'select',
    arcadeGameId: null,
    arcadeMini: null,
    arcadeScore: 0,
    arcadeEnd: null,
    arcadeBest: {},

    watch: null,

    shopTab: 'powerups',

    settings: defaultSettings(),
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
    ledgerNotes: {},        // what moved each standing last: { delta, text }
    ledgerLast: '',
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
    // CS-8 v4 locked sub-objects — initialised empty for new runs
    footnoteState: { unlocked: [], unread: [] }, // GP-1: Architect footnote IDs unlocked this run
    footnoteTimer: 0,                             // seconds until the Architect may speak again
    footnoteLedgerScroll: 0,                      // Narrative UI: scroll offset for the footnote ledger
    footnoteLedgerFocusId: null,                  // Narrative UI: focused ledger entry for deliberate reading
    saidScroll: 0,                                // how far the page of what was said is scrolled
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
  const merged = { ...getMetaDefaults(), ...(safeGet(META_KEY) || safeGet(OLD_META_KEY) || {}) };
  if (!Array.isArray(merged.unlockedWorlds) || merged.unlockedWorlds.length === 0) merged.unlockedWorlds = [1];
  if (!Array.isArray(merged.leaderboard)) merged.leaderboard = [];
  if (!merged.trainingBest) merged.trainingBest = {};
  if (!merged.arcadeBest) merged.arcadeBest = {};
  merged.settings = soundSettings(merged.settings);
  const rows = (v) => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : []), found = merged.discovered || {};          // a list that is missing or damaged starts empty: it must not stop the game at its door
  merged.discovered = { sponsors: rows(found.sponsors), competitors: rows(found.competitors), hires: rows(found.hires) };
  merged.uploadedRepos = rows(merged.uploadedRepos);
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
  registerRepoHires(st.discovered.hires);
  st.touchOnboardingShown = !!meta.touchOnboardingShown;
  st.sponsors.push(...st.discovered.sponsors);
  st.competitors.push(...st.discovered.competitors);
}

let meta = loadMeta();
let st = getFreshState();
applyMetaToState();
loadRun();
if (takeOver && (st.runActive || safeGet(OLD_META_KEY))) { saveMeta(); saveRun(); }      // now it has its own
takeOver = false;

// SkyDisorder — Saving and loading. Keys are never renamed; old saves are brought up to date here.

function safeSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {}
}

function safeGet(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    return null;
  }
}

// ── CS-8: SAVE FORMAT v4 ──────────────────────────────────────────────────────
// Internal version history (stored in save.version):
//   v1 — original Phase 1/2 shape (pre-Phase 4)
//   v2 — added ledger, Phase 4 overlay state (CS-1/2/3)
//   v3 — added bureaucracyTimer, ledgerCrisisActive (CS-5/6)
//   v4 — LOCKED SHAPE: adds footnoteState, spoonState, pivotState sub-objects
//          footnoteState: { unlocked: [] }        — GP-1 Architect footnote tracking
//          spoonState:    { awarded: [], count: 0 } — GP-5 Ceremonial Spoon tracking
//          pivotState:    { history: [], lastId: null, totalCount: 0 }
//                                                   — CS-3 pivot history (replaces raw array)
// Migration ladder in loadRun() fills any missing field with a safe default,
// so ALL older saves (v1–v3) reload cleanly into the v4 shape.
// ── END VERSION HISTORY ───────────────────────────────────────────────────────
function saveRun() {
  if (!st.runActive) return;

  // CS-8: build the three locked sub-objects from live state
  const footnoteUnlocked = Array.isArray(st.footnoteState?.unlocked)
    ? st.footnoteState.unlocked
    : Array.isArray(st.footnoteState?.seen)
      ? st.footnoteState.seen
      : [];
  const footnoteUnread = Array.isArray(st.footnoteState?.unread)
    ? st.footnoteState.unread
    : [];
  const footnoteState = {
    unlocked: footnoteUnlocked.slice(),
    unread: footnoteUnread.filter(id => footnoteUnlocked.includes(id)).slice()
  };

  const spoonState = st.spoonState
    ? {
        awarded:  Array.isArray(st.spoonState.awarded) ? st.spoonState.awarded.slice() : [],
        count:    typeof st.spoonState.count === 'number' ? st.spoonState.count : 0
      }
    : { awarded: [], count: 0 };

  // pivotState absorbs the old flat pivotHistory array
  const pivotState = {
    history:    Array.isArray(st.pivotHistory) ? st.pivotHistory.slice(-20) : [],
    lastId:     st.pivotHistory?.length ? st.pivotHistory[st.pivotHistory.length - 1]?.id ?? null : null,
    totalCount: Array.isArray(st.pivotHistory) ? st.pivotHistory.length : 0
  };

  safeSet(SAVE_KEY, {
    version: 4,                         // CS-8: locked v4 shape
    money: st.money,
    score: st.score,
    strikes: st.strikes,
    maxStrikes: st.maxStrikes,
    streak: st.streak,
    burnRate: st.burnRate,
    runway: st.runway,
    valuation: st.valuation,
    equity: st.equity,
    funding: st.funding,
    ventureDebt: st.ventureDebt,
    totalHolesCleared: st.totalHolesCleared,
    currentWorld: st.currentWorld,
    worldsUnlocked: st.worldsUnlocked,
    worldProgress: st.worldProgress,
    holeInWorld: st.holeInWorld,
    roster: st.roster,
    bench: st.bench,
    teamStats: st.teamStats,
    sponsors: st.sponsors,
    competitors: st.competitors,
    caddyIndex: CADDIES.findIndex(c => c.name === st.caddy.name),
    powerups: st.powerups,
    equipment: st.equipment,
    wealth: st.wealth,
    quarter: st.quarter,
    quarterProgress: st.quarterProgress,
    quarterGoal: st.quarterGoal,
    reputation: st.reputation,
    hype: st.hype,
    compliance: st.compliance,
    auditRisk: st.auditRisk,
    strategyOffers: st.strategyOffers,
    activeInitiatives: st.activeInitiatives,
    milestones: st.milestones,
    ballSpin: st.ballSpin,
    oppX: st.oppX,
    oppY: st.oppY,
    oppZ: st.oppZ,
    oppVX: st.oppVX,
    oppVY: st.oppVY,
    oppVZ: st.oppVZ,
    oppFlying: st.oppFlying,
    oppSpin: st.oppSpin,
    oppStrokes: st.oppStrokes,
    prevScreen: st.prevScreen,
    ledger: st.ledger,
    // Phase 4 overlay idempotency guards
    currentPitchId:           st.currentPitch ? st.currentPitch.title : null,
    currentReviewTemplateId:  st.currentReviewTemplate ? st.currentReviewTemplate.id : null,
    currentReviewVoiceLine:   st.currentReviewVoiceLine,
    currentReviewDebtLine:    st.currentReviewDebtLine,
    currentBureaucracyEventId: st.currentBureaucracyEvent ? st.currentBureaucracyEvent.id : null,
    pitchShownForHole:        st.pitchShownForHole,
    quarterlyShownForHole:    st.quarterlyShownForHole,
    consecutiveLosses:        st.consecutiveLosses,
    consecutiveDeclines:      st.consecutiveDeclines,
    pivotCrisisLatched:       st.pivotCrisisLatched,
    // CS-3 (now via pivotState): keep raw array for backward compat reads
    pivotHistory:             pivotState.history,
    // CS-6 Phase 4 timers
    bureaucracyTimer:         st.bureaucracyTimer || 0,
    ledgerCrisisActive:       st.ledgerCrisisActive || {},
    // CS-8 v4 locked sub-objects
    footnoteState,
    spoonState,
    pivotState,
  });
  refreshMenuContinueState();
}

function loadRun() {
  let save = safeGet(SAVE_KEY);

  // ── Legacy key migration: old skydisorder_v4_run → current key ──────────────
  if (!save) {
    const legacy = safeGet(SAVE_KEY_LEGACY_V4);
    if (legacy) {
      console.log('[save] CS-8: migrating legacy key save → current key');
      save = { ...legacy }; // version field inside will drive the ladder below
      safeSet(SAVE_KEY, save);
      try { localStorage.removeItem(SAVE_KEY_LEGACY_V4); } catch (e) {}
    }
  }
  if (!save) return false;

  const ver = save.version ?? 1;
  if (ver < 4) console.log(`[save] CS-8: migrating save v${ver} → v4`);

  // ── Core fields (present in all versions) ───────────────────────────────────
  st.runActive          = true;
  st.money              = save.money              ?? 5000;
  st.score              = save.score              ?? 0;
  st.strikes            = save.strikes            ?? 0;
  st.maxStrikes         = save.maxStrikes         ?? 3;
  st.streak             = save.streak             ?? 0;
  st.burnRate           = save.burnRate           ?? 500;
  st.runway             = save.runway             ?? 24;
  st.valuation          = save.valuation          ?? 10000;
  st.equity             = save.equity             ?? 100;
  st.funding            = save.funding            ?? 0;
  st.ventureDebt        = {
    active: !!save.ventureDebt?.active,
    principal: save.ventureDebt?.principal ?? 0,
    rate: save.ventureDebt?.rate ?? 0,
    originationQuarter: save.ventureDebt?.originationQuarter ?? null,
    dueQuarter: save.ventureDebt?.dueQuarter ?? null
  };
  st.totalHolesCleared  = save.totalHolesCleared  ?? 0;
  st.currentWorld       = save.currentWorld       ?? 1;
  st.worldsUnlocked     = save.worldsUnlocked     || st.worldsUnlocked;
  st.worldProgress      = save.worldProgress      || {};
  st.holeInWorld        = save.holeInWorld        || 1;
  st.roster             = save.roster             || [];
  st.bench              = save.bench              || [];
  st.teamStats          = save.teamStats          || {};
  st.sponsors           = (save.sponsors    || DEFAULT_SPONSORS).map(v => ({ ...v }));
  st.competitors        = (save.competitors || DEFAULT_COMPETITORS).map(v => ({ ...v }));
  st.caddy              = CADDIES[Math.max(0, save.caddyIndex || 0)] || CADDIES[0];
  // USER-PLAYTEST-FIX — merge saved powerups with the current catalog so saves
  // made before new powerups existed still see the full shop roster.
  const savedPowerups = (save.powerups || []).map(v => ({ ...v }));
  st.powerups           = clonePowerups().map(def => savedPowerups.find(p => p.id === def.id) || def);
  st.equipment          = (save.equipment  || cloneEquipment()).map(v => ({ ...v }));
  st.wealth             = save.wealth             || st.wealth;
  st.quarter            = save.quarter            ?? 1;
  st.quarterProgress    = save.quarterProgress    ?? 0;
  st.quarterGoal        = save.quarterGoal        ?? 3;
  st.reputation         = save.reputation         ?? 52;
  st.hype               = save.hype               ?? 46;
  st.compliance         = save.compliance         ?? 58;
  st.auditRisk          = save.auditRisk          ?? 12;
  st.strategyOffers     = Array.isArray(save.strategyOffers)    ? save.strategyOffers.map(v => ({ ...v }))    : [];
  st.activeInitiatives  = Array.isArray(save.activeInitiatives) ? save.activeInitiatives.map(v => ({ ...v })) : [];
  st.milestones         = save.milestones         || {};
  st.storyLog           = Array.isArray(save.storyLog) && save.storyLog.length
                            ? save.storyLog.slice(0, 18) : st.storyLog;
  st.oppX               = save.oppX               ?? 150;
  st.oppY               = save.oppY               ?? 360;
  st.oppZ               = save.oppZ               ?? 0;
  st.oppVX              = save.oppVX              ?? 0;
  st.oppVY              = save.oppVY              ?? 0;
  st.oppVZ              = save.oppVZ              ?? 0;
  st.oppFlying          = save.oppFlying          ?? false;
  st.oppSpin            = save.oppSpin            ?? 0;
  st.oppStrokes         = save.oppStrokes         ?? 0;
  st.prevScreen         = save.prevScreen         ?? null;

  // ── Ledger: migrate old camelCase keys → frozen PascalCase (CS-4) ───────────
  const rawLedger = save.ledger || {};
  const oldToNew = {
    vastcart: 'Vastcart', forgeharvest: 'Forgeharvest', mechanicalCrows: 'MechanicalCrow',
    coastalShadow: 'CoastalShadow', solemnOrderFractions: 'FarmableFractions',
    ordinancedMinistry: 'PredictiveCompliance', bespokeApothecary: 'AlgorithmicApprovals',
    foundersRow: 'CursorSpectacles', trustFundDevotional: 'MigratoryFounders',
    nativeHollows: 'NativeHollows', lossHarvesting: 'CommitteeUnnecessarySynergy'
  };
  const migratedLedger = {};
  for (const frozen of Object.keys(FACTIONS)) {
    migratedLedger[frozen] = rawLedger[frozen]
      ?? rawLedger[Object.keys(oldToNew).find(k => oldToNew[k] === frozen)]
      ?? 0;
  }
  // NativeHollows starts at +10 for new saves only
  if (migratedLedger.NativeHollows === 0 && !rawLedger.NativeHollows && !rawLedger.nativeHollows) {
    migratedLedger.NativeHollows = 10;
  }
  st.ledger = migratedLedger;

  // ── v2+ fields: Phase 4 overlay state (CS-1/2/3) ────────────────────────────
  st.pitchShownForHole     = save.pitchShownForHole     || {};
  st.quarterlyShownForHole = save.quarterlyShownForHole || {};
  st.consecutiveLosses     = save.consecutiveLosses     ?? 0;
  st.consecutiveDeclines   = save.consecutiveDeclines   ?? 0;
  st.pivotCrisisLatched    = save.pivotCrisisLatched    ?? false;

  st.currentPitch = save.currentPitchId
    ? (PITCH_DECK.find(p => p.title === save.currentPitchId) || null)
    : null;
  if (save.prevScreen === 'pitch' || save.screen === 'pitch') st.currentPitch = null;

  st.currentReviewTemplate = save.currentReviewTemplateId
    ? (QUARTERLY_TEMPLATES.find(t => t.id === save.currentReviewTemplateId) || null)
    : null;
  st.currentReviewVoiceLine = save.currentReviewVoiceLine ?? null;
  st.currentReviewDebtLine = save.currentReviewDebtLine ?? null;
  if (save.prevScreen === 'review' || save.screen === 'review') {
    st.currentReviewTemplate = null;
    st.currentReviewVoiceLine = null;
    st.currentReviewDebtLine = null;
  }

  st.currentBureaucracyEvent = save.currentBureaucracyEventId
    ? (BUREAUCRACY_EVENTS.find(e => e.id === save.currentBureaucracyEventId) || null)
    : null;
  if (save.prevScreen === 'bureaucracy' || save.screen === 'bureaucracy') st.currentBureaucracyEvent = null;

  st.pivotSource = null; // never resume mid-pivot-open

  // ── v3+ fields: CS-5/6 timers ───────────────────────────────────────────────
  st.bureaucracyTimer = save.bureaucracyTimer ?? 0;
  // ledgerCrisisActive is always reconstructed from ledger (never trust the save)
  st.ledgerCrisisActive = {};
  for (const [key, val] of Object.entries(st.ledger)) {
    if (val <= COLLAPSE_THRESHOLD) st.ledgerCrisisActive[key] = true;
  }

  // ── v4 locked sub-objects (CS-8) ─────────────────────────────────────────────
  // footnoteState — safe default if absent, with migration from older { seen: [] } saves
  const rawFootnote = save.footnoteState;
  const migratedFootnotes = Array.isArray(rawFootnote?.unlocked)
    ? rawFootnote.unlocked
    : Array.isArray(rawFootnote?.seen)
      ? rawFootnote.seen
      : [];
  const migratedUnread = Array.isArray(rawFootnote?.unread)
    ? rawFootnote.unread.filter(id => migratedFootnotes.includes(id))
    : [];
  st.footnoteState = {
    unlocked: migratedFootnotes.slice(),
    unread: migratedUnread.slice()
  };
  st.footnoteLedgerScroll = 0;

  // spoonState — safe default if absent
  const rawSpoon = save.spoonState;
  st.spoonState = {
    awarded: Array.isArray(rawSpoon?.awarded) ? rawSpoon.awarded.slice() : [],
    count:   typeof rawSpoon?.count === 'number' ? rawSpoon.count : 0
  };

  // pivotState — prefer the structured sub-object; fall back to flat pivotHistory array
  const rawPivot = save.pivotState;
  if (rawPivot && Array.isArray(rawPivot.history)) {
    st.pivotHistory = rawPivot.history.slice(-20);
  } else {
    // v2/v3 saves stored a flat pivotHistory array at the top level
    st.pivotHistory = Array.isArray(save.pivotHistory) ? save.pivotHistory.slice(-20) : [];
  }

  // ── Final setup ──────────────────────────────────────────────────────────────
  if (!st.strategyOffers.length) refreshStrategyOffers();
  st.screen = 'playing';
  resetBall();
  refreshMenuContinueState();
  return true;
}

function clearRun() {
  try {
    localStorage.removeItem(SAVE_KEY);
    localStorage.removeItem(SAVE_KEY_LEGACY_V4);
  } catch (err) {}
  refreshMenuContinueState();
}

function refreshMenuContinueState() {
  st.continueAvailable = !!(safeGet(SAVE_KEY) || safeGet(SAVE_KEY_LEGACY_V4));
}

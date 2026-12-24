// SkyDisorder — Saving and loading a run.

/** What the browser would not keep: a private window, or storage that is full. The game goes on unsaved, and says so: once in a line, and on the pause and the settings for as long as it lasts. */
const UNSAVED = new Set();
let unsavedTold = false;
/** → true when the browser has kept it */
function safeSet(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); UNSAVED.delete(key); return true; }
  catch (err) {
    UNSAVED.add(key);
    if (!unsavedTold && typeof sayLine === 'function') { unsavedTold = true; sayLine('Could not save: this browser\'s storage is full or blocked. The run lasts until the tab is closed.', COL.red, { life: 7 }); }
    return false;
  }
}
function safeGet(key) {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : null; } catch (err) { return null; }
}

// 1 first shape, 2 ledger and visitors, 3 timers, 4 footnotes, spoons and pivots as objects, 5 the real golf and the run's history.
// Keys are only ever added. An old save is read field by field, and whatever is missing or of another type starts fresh.
const SAVE_VERSION = 5;
const RUN_FIELDS = [
  'money', 'score', 'strikes', 'maxStrikes', 'streak', 'burnRate', 'runway', 'valuation', 'equity', 'funding', 'ventureDebt',
  'totalHolesCleared', 'currentWorld', 'worldsUnlocked', 'worldProgress', 'holeInWorld', 'roster', 'bench', 'teamStats',
  'sponsors', 'competitors', 'wealth', 'quarter', 'quarterProgress', 'quarterGoal', 'reputation', 'hype', 'compliance', 'auditRisk',
  'strategyOffers', 'activeInitiatives', 'milestones', 'ledger', 'currentReviewVoiceLine', 'currentReviewDebtLine',
  'pitchShownForHole', 'quarterlyShownForHole', 'consecutiveLosses', 'consecutiveDeclines', 'pivotCrisisLatched',
  'bureaucracyTimer', 'ledgerCrisisActive',
  // since 5
  'golf', 'parked', 'toPar', 'card', 'waterHits', 'sandHits', 'storyLog', 'totalStrokes', 'totalMoneyEarned', 'totalScoreEarned',
  'everTookDebt', 'strategyAt', 'oncePerHole', 'wentPublic', 'lastPitch', 'lastLetter',
  'watch',                                                // a bet that is placed is paid for: its match has to come back with it
];
/** The faction names of saves before the eleven keys were frozen. */
const OLD_FACTIONS = {
  vastcart: 'Vastcart', forgeharvest: 'Forgeharvest', mechanicalCrows: 'MechanicalCrow', coastalShadow: 'CoastalShadow',
  solemnOrderFractions: 'FarmableFractions', ordinancedMinistry: 'PredictiveCompliance', bespokeApothecary: 'AlgorithmicApprovals',
  foundersRow: 'CursorSpectacles', trustFundDevotional: 'MigratoryFounders', nativeHollows: 'NativeHollows', lossHarvesting: 'CommitteeUnnecessarySynergy',
};

function saveRun() {
  if (!st.runActive) return;
  const save = { version: SAVE_VERSION };
  for (const key of RUN_FIELDS) save[key] = st[key];
  const owned = (items) => items.map(({ id, owned, equipped }) => ({ id, owned: !!owned, equipped: !!equipped }));
  const { unlocked, unread } = st.footnoteState, history = st.pivotHistory.slice(-20);
  safeSet(SAVE_KEY, Object.assign(save, {
    caddyIndex: CADDIES.findIndex(c => c.name === st.caddy.name),
    powerups: owned(st.powerups), equipment: owned(st.equipment),
    currentPitchId: st.currentPitch ? pitchKey(st.currentPitch) : null,
    currentReviewTemplateId: st.currentReviewTemplate ? st.currentReviewTemplate.id : null,
    currentBureaucracyEventId: st.currentBureaucracyEvent ? letterKey(st.currentBureaucracyEvent) : null,
    footnoteState: { unlocked, unread: unread.filter(id => unlocked.includes(id)) },
    spoonState: st.spoonState, pivotHistory: history,
    pivotState: { history, lastId: history.length ? history[history.length - 1].id : null, totalCount: history.length },
  }));
}

/** The saved run, moved over from the older key when that is all there is. */
function readRun() {
  const save = safeGet(SAVE_KEY);
  if (save) return save;
  const old = safeGet(SAVE_KEY_LEGACY_V4);
  if (old) { safeSet(SAVE_KEY, old); try { localStorage.removeItem(SAVE_KEY_LEGACY_V4); } catch (err) { /* harmless */ } }
  return old;
}

/** Put the saved run back into the state. The screen stays as it is. → true when there was one */
function loadRun() {
  const save = readRun();
  if (!save || typeof save !== 'object' || Array.isArray(save)) return false;
  const fresh = getFreshState(), list = (v) => (Array.isArray(v) ? v : []);
  const same = (a, b) => b === null || (a !== null && typeof a === typeof b && Array.isArray(a) === Array.isArray(b) && !Number.isNaN(a));
  for (const key of RUN_FIELDS) if (key !== 'ledger' && key !== 'ledgerCrisisActive' && save[key] !== undefined && same(save[key], fresh[key])) st[key] = save[key];
  st.wealth = Math.max(meta.wealth || 0, save.wealth || 0); st.watch = soundWatch(st.watch);

  const kept = save.ledger || {};
  st.ledger = {}; st.ledgerCrisisActive = {};
  for (const key of Object.keys(FACTIONS)) {
    const was = Object.keys(OLD_FACTIONS).find(k => OLD_FACTIONS[k] === key);
    st.ledger[key] = clamp(+(kept[key] ?? kept[was] ?? fresh.ledger[key]) || 0, -100, 100);
    if (st.ledger[key] <= COLLAPSE_THRESHOLD) st.ledgerCrisisActive[key] = true;
  }

  const own = (defs, had) => defs.map(def => {
    const h = list(had).find(v => v && v.id === def.id);
    if (h) { def.owned = !!h.owned; if ('equipped' in def) def.equipped = !!h.equipped; }
    return def;
  });
  st.powerups = own(clonePowerups(), save.powerups); st.equipment = own(cloneEquipment(), save.equipment);
  st.caddy = CADDIES[save.caddyIndex] || CADDIES[0];

  const notes = save.footnoteState || {}, unlocked = list(notes.unlocked || notes.seen), spoons = save.spoonState || {};
  st.footnoteState = { unlocked, unread: list(notes.unread).filter(id => unlocked.includes(id)) };
  st.spoonState = { awarded: list(spoons.awarded), count: +spoons.count || list(spoons.awarded).length };
  st.pivotHistory = list((save.pivotState || {}).history || save.pivotHistory).slice(-20);

  if ((save.version || 1) < 5) {                          // a strike used to mean something else; visitors of the old game do not come back
    st.strikes = 0; st.holeInWorld = (st.worldProgress[st.currentWorld] || 0) + 1;
  } else {
    st.currentPitch = PITCH_DECK.find(p => pitchKey(p) === save.currentPitchId) || null;
    st.currentReviewTemplate = QUARTERLY_TEMPLATES.find(t => t.id === save.currentReviewTemplateId) || null;
    st.currentBureaucracyEvent = BUREAUCRACY_EVENTS.find(e => letterKey(e) === save.currentBureaucracyEventId) || null;
  }

  const known = (id) => !!ARCHETYPE_STATS[id];
  st.roster = st.roster.filter(known); st.bench = st.bench.filter(known);
  if (!st.roster.length) { if (st.bench.length) st.roster.push(st.bench.shift()); else initTeam(); }
  for (const id of [...st.roster, ...st.bench]) st.teamStats[id] ||= { stamina: 100, morale: 75, loyalty: 50 };
  if (!WORLDS.some(w => w.id === st.currentWorld)) st.currentWorld = 1;
  if (!st.strategyOffers.length) refreshStrategyOffers();
  st.runActive = true;
  return true;
}

function clearRun() {
  try { localStorage.removeItem(SAVE_KEY); localStorage.removeItem(SAVE_KEY_LEGACY_V4); } catch (err) { /* nothing to clear */ }
}

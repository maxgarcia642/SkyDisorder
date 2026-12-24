/**
 * SkyDisorder — Who comes by between two holes: the quarterly review, a pitch, a letter from the authorities, the pivot table.
 * resolvePostHole() opens them, every choice says what it changes, and all of them end in backToCourse().
 */

// ── what a choice changes ────────────────────────────────────────────────────────────────
const STAT_WORDS = { money: ['cash', 1, '$'], burnRate: ['burn', -1, '$'], runway: ['runway', 1, ''], equity: ['equity', 1, '%'], reputation: ['reputation', 1, ''], hype: ['hype', 1, ''], compliance: ['compliance', 1, ''], auditRisk: ['audit risk', -1, ''], morale: ['morale', 1, ''], score: ['score', 1, ''] };
/** Where a number stops: a choice moves it no further than that. */
const STAT_BOUNDS = { burnRate: [120, Infinity], equity: [0, 100], reputation: [0, 100], hype: [0, 100], compliance: [0, 100], auditRisk: [0, 100] };
const CHANGES = new WeakMap();
/**
 * What a choice asks for, read from the choice itself so that what it says and what it does cannot disagree. A choice has a
 * standingMap, an effect function made of simple steps (s.hype += 5; adjustStanding('Vastcart', 5)), or an effect object.
 * → [{ stat or faction, n }]
 */
function stepsOf(choice) {
  if (!choice) return []; const known = CHANGES.get(choice); if (known) return known; const list = [], { effect } = choice;
  const stat = (key, n) => { if (STAT_WORDS[key] && n) list.push({ stat: key, n }); }, faction = (key, n) => { if (FACTIONS[key] && n) list.push({ faction: key, n }); };
  if (typeof effect === 'function') {
    const code = String(effect); for (const m of code.matchAll(/\bs\.(\w+)\s*(?:([+-])=\s*(\d+)|=\s*[\w.]+\(\s*(?:\d+\s*,\s*)?s\.\w+\s*([+-])\s*(\d+))/g)) stat(m[1], (m[2] || m[4]) === '-' ? -(m[3] || m[5]) : +(m[3] || m[5]));
    for (const m of code.matchAll(/adjustStanding\('(\w+)',\s*([+-]?\d+)/g)) faction(m[1], +m[2]);
  } else if (effect) for (const key in effect) stat(key, effect[key]);
  for (const key in choice.standingMap || {}) faction(key, choice.standingMap[key]);
  CHANGES.set(choice, list); return list;
}
/** What it would change from where things stand now: a number at its floor or its ceiling moves less, or is left out. → [{ text, good }] */
function changesOf(choice) {
  const list = [], seen = {}, word = (name, d, unit = '') => `${name} ${d > 0 ? '+' : '−'}${unit === '$' ? '$' : ''}${commas(Math.abs(d))}${unit === '%' ? '%' : ''}`;
  /** How far n really moves the number called key, which stands at `from` and stays between lo and hi. */
  const moved = (key, from, n, lo, hi) => { const was = key in seen ? seen[key] : from; if (!Number.isFinite(was)) return n; const to = seen[key] = clamp(was + n, lo, hi); return Math.abs(to - was - n) < 1e-6 ? n : Math.round(to - was); };
  for (const { stat, faction, n } of stepsOf(choice)) {
    if (faction) { const d = moved(`ledger ${faction}`, st.ledger[faction], n, -100, 100); if (d) list.push({ text: word(FACTIONS[faction].short, d), good: d > 0 }); continue; }
    const [name, good, unit] = STAT_WORDS[stat], range = STAT_BOUNDS[stat], d = range ? moved(stat, st[stat], n, range[0], range[1]) : n;
    if (d) list.push({ text: word(name, d, unit), good: d * good > 0 });
  }
  return list;
}
/** The changes in green and red, centred at x, in lines no wider than so many pixels. → how many lines */
function drawChanges(list, x, y, wide, px = 17, most = 3) {
  const char = px * readWide, rows = [[]]; let used = 0;
  for (const c of list) { const w = c.text.length * char; if (used && used + w > wide) { if (rows.length === most) break; rows.push([]); used = 0; } rows[rows.length - 1].push(c); used += w + 2 * char; }
  rows.forEach((row, i) => { let at = x - (row.reduce((sum, c) => sum + c.text.length + 2, -2) * char) / 2; for (const c of row) { small(c.text, at, y + i * px * 0.95, px, c.good ? '#7be0a0' : '#ff8f86'); at += (c.text.length + 2) * char; } });
  return rows.length;
}
const inWords = (choice) => changesOf(choice).map(c => c.text).join(', ');
/** Do what a choice does. → what that changed, in words: they are taken before it happens, while the numbers still show how far they can move */
function applyChoice(choice) {
  const words = inWords(choice);
  if (typeof choice.effect === 'function') choice.effect(st); for (const key in choice.standingMap || {}) adjustStanding(key, choice.standingMap[key]);
  for (const key of ['reputation', 'hype', 'compliance', 'auditRisk', 'equity']) st[key] = clamp(st[key], 0, 100); st.burnRate = Math.max(120, st.burnRate);
  return words;
}
/** Every visitor leaves through here. */
function backToCourse() { st.screen = 'playing'; checkPivotCrisis(); if (st.screen === 'playing') Golf.tee(); saveRun(); }

// ── the pitch ────────────────────────────────────────────────────────────────────────────
const FOUNDER_NAMES = { web3RePivoter: 'The Web3 Re-Pivoter', brotherHustleworth: 'Brother Hustleworth', youngMasterReginald: 'Young Master Reginald', greatPioneer: 'The Pioneer', sirWastrel: 'Sir Wastrel', brotherIdleworth: 'Brother Idleworth', pivotAddict: 'The Pivot Addict' };
const pitchKey = (p) => p.id || p.title, pitchTitle = (p) => p.title || p.id.replace(/^pitch_|_\d+$/g, '').replace(/_/g, ' ');

/** Who turns up depends on how the company is doing. */
function pickPitch(pool) {
  const weight = (p) => { const rate = ARCHETYPE_SPAWN_RATES[p.founderArchetype]; return rate ? rate.base * rate.modifier(st) : 0.14; };
  let at = Math.random() * pool.reduce((sum, p) => sum + weight(p), 0);
  return pool.find(p => (at -= weight(p)) <= 0) || pool[0];
}
function triggerPitchGauntlet() {
  st.currentPitch = pickPitch(PITCH_DECK.filter(p => pitchKey(p) !== st.lastPitch)); st.lastPitch = pitchKey(st.currentPitch); st.screen = 'pitch'; playClick();
}
/** decision: 'invest', 'decline', 'counter' or 'roast'; null sends them away without an answer. */
function onPitchResolved(decision) {
  const p = st.currentPitch, deal = p && decision && (p.branches || p.outcomes)[decision]; st.currentPitch = null;
  if (deal) {
    st.consecutiveDeclines = decision === 'decline' ? (st.consecutiveDeclines || 0) + 1 : 0; const words = applyChoice(deal); playSuccess();
    logStory(`[Pitch] ${pitchTitle(p)}: ${decision}. ${deal.text}`); sayLine(deal.text, COL.gold); sayLine(`${decision.toUpperCase()}: ${words}`, COL.cyan);
  } else playClick();
  backToCourse();
}
function drawPitch() {
  const p = st.currentPitch; if (!p) { onPitchResolved(null); return; }
  const who = p.proposer || FOUNDER_NAMES[p.founderArchetype] || 'A Founder', deals = p.branches || p.outcomes, third = deals.counter ? 'counter' : 'roast';
  sheet('PITCH GAUNTLET', COL.gold); GolfHud.face(getPortrait(who), 66, 88, 112, COL.gold); small(pitchTitle(p).toUpperCase(), 198, 102, 28, COL.yel); small(`pitched by ${who}`, 198, 126, 20, COL.cyan); smallWrap(`"${p.pitch || p.pitchLine}"`, 198, 154, 23, 484, '#fff', 'left', 5);
  [['invest', COL.grn], ['decline', COL.ora], [third, COL.red]].forEach(([key, color], i) => {
    if (!deals[key]) return; const x = 66 + i * 210; UI.button(x, 280, 198, 48, key.toUpperCase(), () => onPitchResolved(key), { on: true, color, px: 28, key: String(i + 1) }); drawChanges(changesOf(deals[key]), x + 99, 350, 194, 18, 5);
  });
  UI.button(W / 2 - 100, 470, 200, 32, 'NOT TODAY', () => onPitchResolved(null), { px: 22, key: 'Escape', color: COL.mute });
}

// ── the quarterly review ─────────────────────────────────────────────────────────────────
function triggerQuarterlyReview() {
  const t = pickQuarterlyTemplate(); st.currentReviewTemplate = t; st.currentReviewVoiceLine = pickQuarterlyVoiceCalibrationLine(); if (t) applyChoice({ standingMap: t.standingMap });
  if (st.reputation > 80) adjustStanding('Vastcart', 3); else if (st.reputation <= 50) adjustStanding('NativeHollows', 4);          // the locals notice when the company struggles
  st.screen = 'review'; playClick();
}
function onQuarterlyResolved() { st.currentReviewTemplate = st.currentReviewVoiceLine = st.currentReviewDebtLine = null; playClick(); backToCourse(); }
function drawReview() {
  const t = st.currentReviewTemplate; if (!t) { onQuarterlyResolved(); return; }
  sheet('PERFORMANCE REVIEW', COL.pink); GolfHud.face(getPortrait('Lady Synergy Karen'), 62, 82, 104, COL.pink); small('Lady Synergy Karen, Performance Director', 184, 90, 20, COL.pink); const left = 62, wide = W - 124, end = 414; let y = 114 + smallWrap(t.karenLine, 184, 114, 21, 502, '#fff', 'left', 5) * 19.3; y = Math.max(y + 8, 204);
  const block = (text, px, color, most) => { const lines = Math.min(most, wrapLines(text, Math.floor(wide / (px * readWide))).length), high = lines * px * 0.92; if (y + high > end) return; smallWrap(text, left, y, px, wide, color, 'left', most); y += high + 7; };
  t.metricRoast.slice(0, 3).forEach(line => block(line, 19, COL.pale, 2)); if (st.currentReviewDebtLine) block(st.currentReviewDebtLine, 18, COL.ora, 4);
  const voice = st.currentReviewVoiceLine; if (Array.isArray(voice)) voice.forEach(v => block(`${v.who}: "${v.line}"`, 18, '#9fe7ff', 2)); else if (voice) block(voice.includes('"') ? `Overheard. ${voice}` : `Overheard: "${voice}"`, 18, '#9fe7ff', 2); if (t.vulnerabilityBeat) block(t.vulnerabilityBeat, 18, COL.gold, 2);
  const [grade, color] = st.reputation > 80 ? ['EXCEPTIONAL', COL.grn] : st.reputation > 50 ? ['ACCEPTABLE', COL.yel] : ['CONCERNING', COL.red]; rect(62, 424, W - 124, 34, 'rgba(255,255,255,.06)', 6); small(`GRADE: ${grade}`, 76, 441, 24, color); small(`Reputation ${Math.round(st.reputation)}   Hype ${Math.round(st.hype)}   Compliance ${Math.round(st.compliance)}   ${dollars(st.money)}`, W - 76, 441, 20, '#fff', 'right');
  UI.button(W / 2 - 120, 470, 240, 34, 'CONTINUE THE SPRINT', onQuarterlyResolved, { on: true, px: 23, color: COL.gold, key: ' |Enter|Escape' });
}

// ── a letter ─────────────────────────────────────────────────────────────────────────────
const SIGNED = new WeakMap();
/** The older letters have one effect and no choice: there is only a line to sign on. */
function answersOf(letter) { if (letter.choices && letter.choices.length) return letter.choices; if (!SIGNED.has(letter)) SIGNED.set(letter, [{ label: 'Sign and return', effect: letter.effect }]); return SIGNED.get(letter); }
const letterKey = (letter) => letter.id || letter.name;

function triggerBureaucracyEvent() { const pool = BUREAUCRACY_EVENTS.filter(e => letterKey(e) !== st.lastLetter); st.currentBureaucracyEvent = pickRandom(pool); st.lastLetter = letterKey(st.currentBureaucracyEvent); st.screen = 'bureaucracy'; playClick(); }
function onBureaucracyResolved(answer) {
  const letter = st.currentBureaucracyEvent; st.currentBureaucracyEvent = null;
  if (letter && answer) { const words = applyChoice(answer); logStory(`[Bureaucracy] ${letter.org || letter.name}: ${answer.label}`); sayLine(`Filed. ${words}`, COL.gold); playSuccess(); }
  backToCourse();
}
function drawBureaucracy() {
  const letter = st.currentBureaucracyEvent; if (!letter) { onBureaucracyResolved(null); return; } const answers = answersOf(letter), top = answers.length === 1 ? 96 : 0;
  sheet('AN OFFICIAL LETTER', COL.gold, 40, 30 + top); small(letter.org || letter.name, W / 2, top + 94, 25, COL.cyan, 'center'); rect(62, top + 114, W - 124, 112, 'rgba(255,255,255,.06)', 7, 'rgba(255,215,0,.3)', 1);
  const text = letter.prompt || `${letter.desc} ${letter.flavor || ''}`, lines = Math.min(4, wrapLines(text, Math.floor(590 / (23 * readWide))).length); smallWrap(text, W / 2, top + 170 - (lines - 1) * 10.6, 23, 590, '#fff', 'center', 4);
  answers.forEach((a, i) => { const y = top + 246 + i * 82; UI.button(84, y, W - 168, 42, a.label, () => onBureaucracyResolved(a), { px: 23, color: COL.yel, key: answers.length === 1 ? ' |Enter|1' : String(i + 1) }); drawChanges(changesOf(a), W / 2, y + 56, 580, 18, 1); });
}

// ── the pivot table ──────────────────────────────────────────────────────────────────────
/** Nothing opens on top of something else. */
function canOpenOverlay() { return !st.ledgerOverlayOpen && !['pitch', 'review', 'pivot', 'bureaucracy', 'spoon_ceremony', 'pregate', 'chaos', 'paused', 'gameover', 'ipo', 'epilogue'].includes(st.screen); }
/** The player asks for it: between two swings only. */
function openPivot() { if (Golf.stage === 'play' && Golf.round && Golf.round.phase === 'ready' && canOpenOverlay()) triggerPivotTable('hotkey'); }
function triggerPivotTable(source = 'hotkey') { st.pivotSource = source; st.pivotPick = 0; st.screen = 'pivot'; playClick(); }

/** A feud or two terrible holes in a row open the table by themselves: once, until things have calmed down again. */
function checkPivotCrisis() {
  const feud = Object.keys(st.ledger).some(k => st.ledger[k] <= COLLAPSE_THRESHOLD), slump = st.consecutiveLosses >= 2;
  if (st.pivotCrisisLatched) { if (!feud && !slump) st.pivotCrisisLatched = false; return; } if ((feud || slump) && canOpenOverlay()) { st.pivotCrisisLatched = true; triggerPivotTable('crisis'); playFail(); }
}
function onPivotResolved(id) {
  const option = PIVOT_OPTIONS.find(o => o.id === id), crisis = st.pivotSource === 'crisis'; st.pivotSource = null;
  if (option) { const words = applyChoice(option); st.pivotHistory = [...(st.pivotHistory || []), { id: option.id, hole: st.totalHolesCleared, source: crisis ? 'crisis' : 'hotkey' }].slice(-20); logStory(`[Pivot] ${option.name}: ${option.desc}`); sayLine(`The firm is now ${option.name}: ${words}`, COL.gold); playSuccess(); }
  else { if (crisis) logStory('[Pivot] Crisis deferred. Quillhaven notes this with interest.'); playClick(); }
  backToCourse();
}
function drawPivot() {
  const crisis = st.pivotSource === 'crisis', pick = PIVOT_OPTIONS[st.pivotPick] || PIVOT_OPTIONS[0], feuds = Object.keys(st.ledger).filter(k => st.ledger[k] <= COLLAPSE_THRESHOLD).map(k => FACTIONS[k].short);
  sheet('THE PIVOT TABLE', crisis ? COL.red : COL.cyan, 26, 30, W - 52); small(!crisis ? 'Reconsider thy direction. Very strategic. Very deliberate.' : feuds.length ? `Blood feud with ${feuds.join(', ')}. Something must change.` : `${st.consecutiveLosses} terrible holes in a row. The Committee suggests a new direction.`, W / 2, 84, 20, crisis ? '#ff9a94' : COL.pale, 'center');
  PIVOT_OPTIONS.forEach((o, i) => UI.button(48 + (i % 2) * 188, 106 + (i >> 1) * 56, 180, 48, o.name, () => { st.pivotPick = i; playClick(); }, { px: 19, on: o === pick, color: o === pick ? COL.yel : COL.cyan }));
  plate(436, 106, 266, 328, COL.yel); small(pick.name, 569, 130, 25, COL.yel, 'center'); const n = smallWrap(pick.desc, 569, 160, 20, 242, '#fff', 'center', 6); drawChanges(changesOf(pick), 569, 176 + n * 18.4, 246, 18, 7);
  UI.button(436, 446, 266, 46, 'PIVOT', () => onPivotResolved(pick.id), { on: true, px: 28, color: COL.yel, key: ' |Enter' }); UI.button(48, 446, 368, 46, crisis ? 'DEFER THE CRISIS' : 'STAY THE COURSE', () => onPivotResolved(null), { px: 23, color: COL.mute, key: 'Escape|p' });
  const step = (by) => () => { st.pivotPick = (st.pivotPick + by + PIVOT_OPTIONS.length) % PIVOT_OPTIONS.length; playClick(); }; UI.area(-9, -9, 1, 1, step(-1), 'ArrowLeft'); UI.area(-9, -9, 1, 1, step(1), 'ArrowRight'); UI.area(-9, -9, 1, 1, step(-2), 'ArrowUp'); UI.area(-9, -9, 1, 1, step(2), 'ArrowDown');
}

// SkyDisorder — The Architect's Marginalia.

// ── ARCHITECT FOOTNOTES ──────────────────────────────────────────────────────

const ARCHITECT_FOOTNOTES = [
  { id: 1, trigger: "hole1", text: "1. The Architect notes your first swing. He notes everything. He has noted, for instance, that nobody reads footnotes until one begins to sound like a threat." },
  { id: 2, trigger: "shot2", text: "2. The Architect considers momentum a cousin of denial. Both travel farther than they ought to when struck cleanly." },
  { id: 3, trigger: "world1_jobfair", text: "3. The job fair is not a market so much as a velvet-lined auction of exhaustion. The Architect admires the lighting." },
  { id: 4, trigger: "hazard_water1", text: "4. The water hazard was placed exactly where panic prefers to land. The Architect insists this was topography, not policy." },
  { id: 5, trigger: "caddy1", text: "5. Caddies speak in proverbs because direct warnings are expensive. The Architect once priced one." },
  { id: 6, trigger: "hire1", text: "6. Your first hire smiles with the brittle confidence of somebody who has already rehearsed their own exit interview." },
  { id: 7, trigger: "hole3", text: "7. In Quillhaven, even encouragement arrives with an invoice attached. The Architect did not invent this. He merely indexed it." },
  { id: 8, trigger: "world2", text: "8. The second district glows the way bad ideas do: fluorescent, underfunded, and impossible to ignore once installed." },
  { id: 9, trigger: "bureaucracy1", text: "9. The forms are not meant to be completed. They are meant to confirm that completion remains theoretically possible." },
  { id: 10, trigger: "quarter1", text: "10. A quarter begins the moment leadership decides that time itself should be measured against targets." },
  { id: 11, trigger: "bunker1", text: "11. Some bunkers began as decorative features. Then a committee discovered they could also symbolize accountability." },
  { id: 12, trigger: "pitch1", text: "12. Pitch decks are a liturgy for people who would rather worship forecasts than weather." },
  { id: 13, trigger: "bench1", text: "13. The bench is where charisma goes to develop a limp. The Architect recommends cushions and fewer delusions." },
  { id: 14, trigger: "birdie1", text: "14. A birdie creates a brief silence in the ecosystem. Everyone pauses to see whether competence was intentional." },
  { id: 15, trigger: "world2_review", text: "15. Reviews do not measure value. They measure how politely value agreed to be flattened into columns." },
  { id: 16, trigger: "drone1", text: "16. The drones mistake the Architect for weather. This is one of the kinder errors committed in his vicinity." },
  { id: 17, trigger: "ledger1", text: "17. The ledger remembers what the people involved are paid to forget. This is why it sits so confidently in the dark." },
  { id: 18, trigger: "world3", text: "18. Logistics taught Quillhaven a cruel philosophy: if suffering moves fast enough, someone will call it efficiency." },
  { id: 19, trigger: "tea1", text: "19. Goodwife Henrietta's tea room has outlasted three accelerators, two rebrands, and an extremely sincere blockchain. The Architect takes notes there." },
  { id: 20, trigger: "feud1", text: "20. The first blood feud is always educational. At last the ecosystem stops pretending it is a network and admits it is a mouth." },
  { id: 21, trigger: "quarter2", text: "21. The Architect once drafted a cap table the way monks illuminate a manuscript: carefully, devotionally, and with no practical expectation of mercy." },
  { id: 22, trigger: "pitch2", text: "22. Every founder claims to be building the future. Most are merely leasing vocabulary from it." },
  { id: 23, trigger: "map3", text: "23. Nobody asks who designed the fairways. This suits the Architect, who has long preferred influence to applause." },
  { id: 24, trigger: "sand2", text: "24. Sand remembers shoes. The Architect has seen auditors leave sharper prints than golfers." },
  { id: 25, trigger: "hire2", text: "25. Some hires arrive with talent. Others arrive with survivable damage and excellent posture. Quillhaven values both." },
  { id: 26, trigger: "review2", text: "26. Lady Synergy Karen suspects the margins are watching back. She is more correct than policy permits." },
  { id: 27, trigger: "pivot1", text: "27. Every pivot leaves behind a ghost of the sentence that was once going to explain everything." },
  { id: 28, trigger: "world4", text: "28. Rebranding is the civic religion of people who have misplaced causality. The Architect observes holy days reluctantly." },
  { id: 29, trigger: "audit1", text: "29. An audit is merely panic with stationery. The Architect respects stationery more than panic, but only slightly." },
  { id: 30, trigger: "midgame", text: "30. The Architect was once a founder too. He does not speak of the pivot. He speaks only of the footnote that survived it." },
  { id: 31, trigger: "watch1", text: "31. Watch mode resembles a board meeting in one key respect: everyone is wagering against the body while praising the strategy." },
  { id: 32, trigger: "training1", text: "32. Training is what institutions call repetition when they need it to sound aspirational." },
  { id: 33, trigger: "hole12", text: "33. You are not the first to drag solvency across grass and call it sport. The Architect has archived others." },
  { id: 34, trigger: "world5", text: "34. Whiteboards encourage a dangerous fiction: that a mess becomes a plan if surrounded by enough arrows." },
  { id: 35, trigger: "pitch3", text: "35. The Architect can identify a doomed venture by font choice alone. He wishes this were a joke and not a professional scar." },
  { id: 36, trigger: "henrietta1", text: "36. Goodwife Henrietta once asked the Architect whether he was building something or erasing something. He requested more tea instead of answering." },
  { id: 37, trigger: "bureaucracy2", text: "37. The kettle hissed like counsel. The footnote remained unresolved." },
  { id: 38, trigger: "ledger2", text: "38. Faction standings are not alliances. They are weather reports filed by the wounded." },
  { id: 39, trigger: "bench2", text: "39. If you bench enough voices, they begin to sound like an archive. The Architect finds this familiar." },
  { id: 40, trigger: "watch2", text: "40. Spectators prefer collapse at a tasteful distance. It allows them to call themselves analytical." },
  { id: 41, trigger: "hire3", text: "41. Hireable archetypes are how Quillhaven launders grief into banter. The Architect approves of the craftsmanship, not the need." },
  { id: 42, trigger: "audit2", text: "42. Compliance was allegedly built to protect people. Then it discovered revenue, and developed a personality disorder." },
  { id: 43, trigger: "quarter3", text: "43. Some quarters end. Others simply receive new names, cleaner slides, and the exact same fear." },
  { id: 44, trigger: "world6", text: "44. By the sixth district, the course begins to resemble a diagram of somebody's private apology." },
  { id: 45, trigger: "map6", text: "45. World maps imply conquest. This one is closer to an after-action report written by someone trying, with mixed success, to sound unemotional." },
  { id: 46, trigger: "unlock7", text: "46. Each newly opened region was once a sentence the Architect removed for clarity. The trouble with clarity, he learned, is that it makes certain cruelties look efficient." },
  { id: 47, trigger: "ipoRumor", text: "47. An IPO is only panic taught posture. Dress it in valuation, powder its nose, and suddenly the same fear is invited on television." },
  { id: 48, trigger: "menuEcho", text: "48. If you hear a tapping beneath the menu glass, do not be alarmed. That is merely a footnote discovering it has been carrying too much weight to remain decorative." },
  { id: 49, trigger: "architectNear", text: "49. The Architect built margins wide enough to hide inside. At the time this felt prudent. Later it became biography." },
  { id: 50, trigger: "quarter4", text: "50. He has been moving one line closer to the main text each quarter. Everyone called it polish because institutions will rename any approach that makes them nervous." },
  { id: 51, trigger: "hole24", text: "51. By now you have noticed that score behaves less like glory and more like evidence. The ecosystem prefers evidence that flatters the people billing for it." },
  { id: 52, trigger: "world7", text: "52. The ball obeys physics. The system obeys appetite. Only one of these, notably, claims to be meritocratic." },
  { id: 53, trigger: "blueprint", text: "53. There was an original blueprint: cleaner lines, fewer locals, nicer margins, almost no friction from inconvenient humanity. It would have scaled beautifully. It would have been monstrous." },
  { id: 54, trigger: "warmth", text: "54. The Architect damaged that blueprint by meeting the people it intended to erase into customer segments, labor pools, and acceptable loss." },
  { id: 55, trigger: "seams", text: "55. This is why Quillhaven still leaks warmth through the satire. Somebody failed—deliberately, repeatedly—to finish sanding the human edges off." },
  { id: 56, trigger: "glass", text: "56. Once, between shots, someone saw the Architect in the reflection and filed a rendering bug. He was too tired to correct them, and too amused not to save the note." },
  { id: 57, trigger: "promotion", text: "57. Later the bug was escalated, workshopped, and reclassified as a feature. This is how systems apologize when they cannot afford remorse." },
  { id: 58, trigger: "endgame1", text: "58. When the final ledgers open, do not ask whether the Architect built the machine. Ask what the machine kept asking him to cut away, and how long he managed to refuse." },
  { id: 59, trigger: "endgame2", text: "59. He has not been watching you to judge you. He has been watching to see whether anyone still notices the seams, the people inside them, and the cost of calling that cost 'strategy'." },
  { id: 60, trigger: "endgame3", text: "60. The Architect closes the ledger at last. 'I was not the system,' he writes. 'I was the tired little part of it that kept leaving room in the margins for people to remain people. If this place feels warmer than it was designed to be, that was me. And now, a little, it is you.'" }
];

function architectStoryMention(s, pattern) {
  return Array.isArray(s.storyLog) && s.storyLog.some(line => pattern.test(String(line)));
}

function architectStoryMentionCount(s, pattern) {
  return Array.isArray(s.storyLog)
    ? s.storyLog.reduce((count, line) => count + (pattern.test(String(line)) ? 1 : 0), 0)
    : 0;
}

function architectRosterCount(s) {
  return (s.roster?.length || 0) + (s.bench?.length || 0);
}

function architectTriggerMet(trigger, s) {
  switch (trigger) {
    case 'hole1': return s.totalStrokes >= 1 || s.totalHolesCleared >= 1;
    case 'shot2': return s.totalStrokes >= 2;
    case 'world1_jobfair': return s.screen === SCREEN.JOBFAIR || s.jobOffers.length > 0 || architectRosterCount(s) >= 1;
    case 'hazard_water1': return s.waterHits >= 1;
    case 'caddy1': return s.totalHolesCleared >= 1 || s.totalStrokes >= 3;
    case 'hire1': return architectRosterCount(s) >= 1;
    case 'hole3': return s.totalHolesCleared >= 3;
    case 'world2': return s.currentWorld >= 2 || s.worldsUnlocked.includes(2);
    case 'bureaucracy1': return !!s.currentBureaucracyEvent || architectStoryMentionCount(s, /^\[Bureaucracy\]/) >= 1;
    case 'quarter1': return s.quarter >= 1 && s.totalHolesCleared >= 2;
    case 'bunker1': return s.sandHits >= 1;
    case 'pitch1': return !!s.currentPitch || s.totalHolesCleared >= 4;
    case 'bench1': return s.screen === SCREEN.BENCH || (s.bench?.length || 0) >= 1;
    case 'birdie1': return s.totalHolesCleared >= 4;
    case 'world2_review': return !!s.currentReviewTemplate || s.quarter >= 2;
    case 'drone1': return architectStoryMention(s, /Buzzwick|crow|drone/i) || (s.ledger?.MechanicalCrow || 0) !== 0;
    case 'ledger1': return !!s.ledgerOverlayOpen || Object.values(s.ledger || {}).some(v => v !== 0);
    case 'world3': return s.currentWorld >= 3 || s.worldsUnlocked.includes(3);
    case 'tea1': return architectStoryMention(s, /Henrietta|tea/i) || (s.ledger?.NativeHollows || 0) >= 14;
    case 'feud1': return Object.values(s.ledger || {}).some(v => v <= COLLAPSE_THRESHOLD);
    case 'quarter2': return s.quarter >= 2;
    case 'pitch2': return (!!s.currentPitch && s.quarter >= 2) || s.totalHolesCleared >= 8;
    case 'map3': return s.screen === SCREEN.WORLD_MAP || s.currentWorld >= 3 || s.worldsUnlocked.length >= 3;
    case 'sand2': return s.sandHits >= 2;
    case 'hire2': return architectRosterCount(s) >= 2;
    case 'review2': return (!!s.currentReviewTemplate && s.quarter >= 2) || s.totalHolesCleared >= 8;
    case 'pivot1': return (s.pivotHistory?.length || 0) >= 1;
    case 'world4': return s.currentWorld >= 4 || s.worldsUnlocked.includes(4);
    case 'audit1': return architectStoryMentionCount(s, /^\[Audit\]/) >= 1;
    case 'midgame': return s.totalHolesCleared >= 10;
    case 'watch1': return s.screen === SCREEN.WATCH || !!s.watch;
    case 'training1': return s.screen === SCREEN.TRAINING || !!s.trainingMini || Object.keys(s.trainingBest || {}).length >= 1;
    case 'hole12': return s.totalHolesCleared >= 12;
    case 'world5': return s.currentWorld >= 5 || s.worldsUnlocked.includes(5);
    case 'pitch3': return (!!s.currentPitch && s.totalHolesCleared >= 12) || s.quarter >= 3;
    case 'henrietta1': return architectStoryMentionCount(s, /Henrietta|tea/i) >= 1 || (s.ledger?.NativeHollows || 0) >= 20;
    case 'bureaucracy2': return architectStoryMentionCount(s, /^\[Bureaucracy\]/) >= 2 || s.quarter >= 3;
    case 'ledger2': return (!!s.ledgerOverlayOpen && s.totalHolesCleared >= 10) || Object.values(s.ledger || {}).some(v => v >= 60 || v <= COLLAPSE_THRESHOLD);
    case 'bench2': return (s.screen === SCREEN.BENCH && s.totalHolesCleared >= 10) || (s.bench?.length || 0) >= 2;
    case 'watch2': return (s.screen === SCREEN.WATCH && s.watch?.phase === 'result') || (s.watch?.hole || 0) >= 2 || s.totalHolesCleared >= 14;
    case 'hire3': return architectRosterCount(s) >= 3;
    case 'audit2': return architectStoryMentionCount(s, /^\[Audit\]/) >= 2 || (s.auditRisk >= 60 && s.quarter >= 3);
    case 'quarter3': return s.quarter >= 3;
    case 'world6': return s.currentWorld >= 6 || s.worldsUnlocked.includes(6);
    case 'map6': return s.screen === SCREEN.WORLD_MAP || s.currentWorld >= 6 || s.worldsUnlocked.includes(6);
    case 'unlock7': return s.worldsUnlocked.includes(7);
    case 'ipoRumor': return s.currentWorld >= 7 || s.funding >= 6 || s.quarter >= 4;
    case 'menuEcho': return (s.screen === SCREEN.MAIN_MENU && s.totalHolesCleared >= 18) || s.quarter >= 4;
    case 'architectNear': return s.totalHolesCleared >= 18 || s.currentWorld >= 6;
    case 'quarter4': return s.quarter >= 4;
    case 'hole24': return s.totalHolesCleared >= 24;
    case 'world7': return s.currentWorld >= 7 || s.worldsUnlocked.includes(7);
    case 'blueprint': return s.currentWorld >= 7 || s.totalHolesCleared >= 24;
    case 'warmth': return (s.ledger?.NativeHollows || 0) >= 25 || architectStoryMentionCount(s, /Henrietta|tea/i) >= 2;
    case 'seams': return s.totalHolesCleared >= 26;
    case 'glass': return s.currentWorld >= 8 || s.quarter >= 5;
    case 'promotion': return s.screen === SCREEN.IPO || s.currentWorld >= 8;
    case 'endgame1': return s.screen === SCREEN.IPO || s.totalHolesCleared >= 28 || s.currentWorld >= 8;
    case 'endgame2': return s.screen === SCREEN.IPO || s.totalHolesCleared >= 29 || s.quarter >= 5;
    case 'endgame3': return s.screen === SCREEN.IPO || !!s.gameOverCeremony || !!s.ipoComplete;
    default: return false;
  }
}

const noteText = (note) => note.text.replace(/^\d+\.\s*/, '');
function unlockFootnote(note) { st.footnoteState.unlocked.push(note.id); st.footnoteState.unread.push(note.id); }
const nextFootnote = () => ARCHITECT_FOOTNOTES.find(f => !st.footnoteState.unlocked.includes(f.id) && architectTriggerMet(f.trigger, st));

/** He speaks beside the hole's card only, never while somebody aims or swings, and not too often. */
function updateArchitectFootnote(dt) {
  if (st.footnoteTimer > 0) { st.footnoteTimer -= dt; return; }
  if (!st.runActive || st.screen !== 'playing' || Golf.stage !== 'card' || BAND.now || BAND.queue.length) return;
  const note = nextFootnote(); if (!note) return;
  unlockFootnote(note); st.footnoteTimer = 25; sayLine(`The Architect notes: ${noteText(note)}`, COL.cyan, { life: 12 }); saveRun();
}
/** At the end of a run whatever he has left goes into the ledger unsaid. */
function fileFootnotes() { for (let note; (note = nextFootnote());) unlockFootnote(note); }

function getUnlockedArchitectFootnotes() {
  const unlockedIds = Array.isArray(st.footnoteState?.unlocked) ? st.footnoteState.unlocked : [];
  return ARCHITECT_FOOTNOTES.filter(f => unlockedIds.includes(f.id));
}

function getUnreadArchitectFootnoteIds() {
  return Array.isArray(st.footnoteState?.unread) ? st.footnoteState.unread : [];
}

function markArchitectFootnoteRead(id) {
  if (!Array.isArray(st.footnoteState?.unread) || id == null) return false;
  const nextUnread = st.footnoteState.unread.filter(unreadId => unreadId !== id);
  if (nextUnread.length === st.footnoteState.unread.length) return false;
  st.footnoteState.unread = nextUnread;
  saveRun();
  return true;
}

function getLatestUnlockedArchitectFootnote() {
  const footnotes = getUnlockedArchitectFootnotes();
  return footnotes.length ? footnotes[footnotes.length - 1] : null;
}

function getLatestUnreadArchitectFootnote() {
  const unreadIds = new Set(getUnreadArchitectFootnoteIds());
  const footnotes = getUnlockedArchitectFootnotes();
  for (let i = footnotes.length - 1; i >= 0; i--) {
    if (unreadIds.has(footnotes[i].id)) return footnotes[i];
  }
  return null;
}

function getRelevantArchitectFootnote() {
  return getLatestUnreadArchitectFootnote() || getLatestUnlockedArchitectFootnote();
}

// ── the page with all of them ────────────────────────────────────────────────────────────
const NOTES = { x: 34, y: 86, w: 682, h: 406, px: 20, step: 19 };
/** Where every note stands on the long page. → { list: [{ note, lines, y, h }], most: how far it scrolls } */
function footnotePage() {
  let y = 8;
  const list = getUnlockedArchitectFootnotes().map(note => { const lines = wrapLines(noteText(note), Math.floor((NOTES.w - 74) / (NOTES.px * readWide))), at = { note, lines, y, h: 40 + lines.length * NOTES.step }; y += at.h + 8; return at; });
  return { list, most: Math.max(0, y - NOTES.h) };
}
function scrollFootnotes(by) { st.footnoteLedgerScroll = clamp((st.footnoteLedgerScroll || 0) + by, 0, footnotePage().most); }
/** Bring a note to the middle of the page and mark it. */
function showFootnote(id) {
  const { list, most } = footnotePage(), at = list.find(a => a.note.id === id); if (!at) return;
  st.footnoteLedgerScroll = clamp(at.y - (NOTES.h - at.h) / 2, 0, most); st.footnoteLedgerFocusId = FLOW.want = id;
}
function showLatestFootnote() { const note = getRelevantArchitectFootnote(); st.footnoteLedgerFocusId = null; if (note) showFootnote(note.id); }
/** A click on a note, or ENTER on the marked one: it is read, and the next new one comes up. */
function readFootnote(id) { const fresh = markArchitectFootnoteRead(id), next = fresh && getLatestUnreadArchitectFootnote(); if (next) showFootnote(next.id); else st.footnoteLedgerFocusId = id; playClick(); }

function drawFootnoteLedger() {
  const { list, most } = footnotePage(), unread = getUnreadArchitectFootnoteIds(), { x, y, w, h, px, step } = NOTES, by = st.footnoteLedgerScroll = clamp(st.footnoteLedgerScroll || 0, 0, most);
  const latest = () => { UI.foot(566, 502, 150, 32, unread.length ? 'NEXT NEW ONE' : 'NEWEST', () => { showLatestFootnote(); playClick(); }, { px: 21, off: !list.length, color: '#e6c766', key: 'l' }); if (st.footnoteLedgerFocusId != null) UI.hot(' |Enter', () => readFootnote(st.footnoteLedgerFocusId)); backButton(); };
  page("THE ARCHITECT'S FOOTNOTES", '#e6c766', `${list.length} of ${ARCHITECT_FOOTNOTES.length} found`, unread.length ? `${unread.length} new` : 'all read');
  UI.line('What he writes in the margins of a run. A click files a new one as read.', W / 2, 64, 19, '#c4b083', 'center');
  if (FLOW.on) {                                                                          // with LARGE TEXT the whole page scrolls
    for (const { note } of list) {
      const { id } = note, lines = smallLines(noteText(note), px, LARGE.wide - 24), high = 38 + lines.length * step, top = UI.take(high, 8), fresh = unread.includes(id), marked = st.footnoteLedgerFocusId === id;
      rect(0, top, LARGE.wide, high, marked ? 'rgba(200,168,75,.2)' : 'rgba(255,255,255,.045)', 6, marked ? '#e6c766' : fresh ? 'rgba(230,199,102,.55)' : 'rgba(255,255,255,.1)', 1.5); small(`No. ${id}`, 12, top + 15, 20, '#e6c766'); if (fresh) small('NEW', LARGE.wide - 12, top + 15, 20, COL.cyan, 'right');
      lines.forEach((line, i) => small(line, 12, top + 37 + i * step, px, '#e9e0cc')); UI.area(0, top, LARGE.wide, high, () => readFootnote(id), '', id);
    }
    if (!list.length) { UI.line('The margins are empty.', 0, 0, 26, COL.pale, 'center'); UI.line('Play a hole, and he will begin.', 0, 0, 20, COL.mute, 'center'); } latest(); return;
  }
  plate(x, y, w, h, '#c8a84b', 'rgba(24,17,8,.95)', 8); X.save(); X.beginPath(); X.rect(x + 2, y + 2, w - 4, h - 4); X.clip();
  for (const at of list) {
    const top = y + at.y - by, { id } = at.note, fresh = unread.includes(id), marked = st.footnoteLedgerFocusId === id; if (top + at.h < y || top > y + h) continue;
    rect(x + 10, top, w - 40, at.h, marked ? 'rgba(200,168,75,.2)' : 'rgba(255,255,255,.045)', 6, marked ? '#e6c766' : fresh ? 'rgba(230,199,102,.55)' : 'rgba(255,255,255,.1)', 1.5);
    small(`No. ${id}`, x + 24, top + 15, 20, '#e6c766'); if (fresh) small('NEW', x + w - 44, top + 15, 20, COL.cyan, 'right'); at.lines.forEach((line, i) => small(line, x + 24, top + 37 + i * step, px, '#e9e0cc'));
    const from = Math.max(top, y), to = Math.min(top + at.h, y + h); UI.area(x + 10, from, w - 40, to - from, () => readFootnote(id));
  }
  X.restore(); if (!list.length) { small('The margins are empty.', W / 2, 270, 26, COL.pale, 'center'); small('Play a hole, and he will begin.', W / 2, 298, 20, COL.mute, 'center'); }
  if (most > 0) { const long = Math.max(30, h * h / (most + h)); rect(x + w - 20, y + 8, 7, h - 16, 'rgba(255,255,255,.1)', 3); rect(x + w - 20, y + 8 + (h - 16 - long) * by / most, 7, long, '#e6c766', 3); }
  UI.button(34, 502, 90, 32, 'UP', () => { scrollFootnotes(-220); playClick(); }, { px: 21, off: by <= 0, color: COL.cyan }); UI.button(132, 502, 90, 32, 'DOWN', () => { scrollFootnotes(220); playClick(); }, { px: 21, off: by >= most, color: COL.cyan });
  latest();
}


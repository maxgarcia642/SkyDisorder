// SkyDisorder — The Architect's Marginalia.

// ── ARCHITECT FOOTNOTES ──────────────────────────────────────────────────────
const ARCHITECT_FOOTNOTE_DISPLAY_TIME = 8.5;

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
    case 'hazard_water1': return s.strikes >= 1;
    case 'caddy1': return s.totalHolesCleared >= 1 || s.totalStrokes >= 3;
    case 'hire1': return architectRosterCount(s) >= 1;
    case 'hole3': return s.totalHolesCleared >= 3;
    case 'world2': return s.currentWorld >= 2 || s.worldsUnlocked.includes(2);
    case 'bureaucracy1': return !!s.currentBureaucracyEvent || architectStoryMentionCount(s, /^\[Bureaucracy\]/) >= 1;
    case 'quarter1': return s.quarter >= 1 && s.totalHolesCleared >= 2;
    case 'bunker1': return s.strikes >= 2;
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
    case 'sand2': return s.strikes >= 3;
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

function updateArchitectFootnote(dt) {
  if (st.footnoteTimer > 0) {
    st.footnoteTimer -= dt;
    if (st.footnoteTimer <= 0) st.currentFootnote = null;
    return;
  }
  const unlocked = Array.isArray(st.footnoteState?.unlocked) ? st.footnoteState.unlocked : [];
  const unread = Array.isArray(st.footnoteState?.unread) ? st.footnoteState.unread : [];
  const nextFootnote = ARCHITECT_FOOTNOTES.find(f => !unlocked.includes(f.id) && architectTriggerMet(f.trigger, st));
  if (!nextFootnote) return;
  st.currentFootnote = nextFootnote;
  st.footnoteTimer = ARCHITECT_FOOTNOTE_DISPLAY_TIME;
  unlocked.push(nextFootnote.id);
  if (!unread.includes(nextFootnote.id)) unread.push(nextFootnote.id);
  st.footnoteState.unlocked = unlocked;
  st.footnoteState.unread = unread;
  saveRun();
}

function getUnlockedArchitectFootnotes() {
  const unlockedIds = Array.isArray(st.footnoteState?.unlocked) ? st.footnoteState.unlocked : [];
  return ARCHITECT_FOOTNOTES.filter(f => unlockedIds.includes(f.id));
}

function getUnreadArchitectFootnoteIds() {
  return Array.isArray(st.footnoteState?.unread) ? st.footnoteState.unread : [];
}

function hasUnreadArchitectFootnotes() {
  return getUnreadArchitectFootnoteIds().length > 0;
}

function isArchitectFootnoteUnread(id) {
  return id != null && getUnreadArchitectFootnoteIds().includes(id);
}

function markArchitectFootnotesRead() {
  if (!Array.isArray(st.footnoteState?.unread) || st.footnoteState.unread.length === 0) return;
  st.footnoteState.unread = [];
  saveRun();
}

function markArchitectFootnoteRead(id) {
  if (!Array.isArray(st.footnoteState?.unread) || id == null) return false;
  const nextUnread = st.footnoteState.unread.filter(unreadId => unreadId !== id);
  if (nextUnread.length === st.footnoteState.unread.length) return false;
  st.footnoteState.unread = nextUnread;
  saveRun();
  return true;
}

function markArchitectFootnotesReadByIds(ids) {
  if (!Array.isArray(ids) || !ids.length || !Array.isArray(st.footnoteState?.unread) || st.footnoteState.unread.length === 0) return false;
  const idSet = new Set(ids);
  const nextUnread = st.footnoteState.unread.filter(unreadId => !idSet.has(unreadId));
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

function getFootnoteLedgerScrollForId(targetId, align = 'center') {
  const metrics = getFootnoteLedgerMetrics();
  const { footnotes, viewH, maxScroll, entryGap } = metrics;
  let offset = 0;

  for (let i = 0; i < footnotes.length; i++) {
    const footnote = footnotes[i];
    const lines = wrapLines(footnote.text, 62);
    const entryH = 28 + Math.max(1, lines.length) * 14 + 14;
    if (footnote.id === targetId) {
      if (align === 'start') return clamp(offset, 0, maxScroll);
      if (align === 'end') return clamp(offset - Math.max(0, viewH - entryH), 0, maxScroll);
      return clamp(offset - Math.max(0, (viewH - entryH) * 0.5), 0, maxScroll);
    }
    offset += entryH + (i < footnotes.length - 1 ? entryGap : 0);
  }

  return null;
}

function jumpFootnoteLedgerToId(targetId, align = 'center') {
  const scroll = getFootnoteLedgerScrollForId(targetId, align);
  if (scroll == null) return false;
  st.footnoteLedgerScroll = scroll;
  st.footnoteLedgerFocusId = targetId;
  return true;
}

function clearFootnoteLedgerFocus() {
  st.footnoteLedgerFocusId = null;
}

function focusLatestUnreadArchitectFootnote() {
  const unreadIds = new Set(getUnreadArchitectFootnoteIds());
  const footnotes = getUnlockedArchitectFootnotes();
  for (let i = footnotes.length - 1; i >= 0; i--) {
    if (unreadIds.has(footnotes[i].id)) {
      return jumpFootnoteLedgerToId(footnotes[i].id, 'center');
    }
  }
  return false;
}

function focusLatestArchitectFootnote() {
  const latest = getLatestUnlockedArchitectFootnote();
  if (!latest) return false;
  return jumpFootnoteLedgerToId(latest.id, 'end');
}

function getFootnoteLedgerMetrics() {
  const PX = 62, PY = 42, PW = W - 124, PH = H - 84;
  // USER-PLAYTEST-FIX — headerH must clear the title block AND the
  // "currently open / latest entry" desk preview (which ends at PY+152).
  // It was 72, which drew the scrolling entries underneath the preview box.
  const headerH = 162;
  const footerH = 52;
  const viewY = PY + headerH;
  const viewH = PH - headerH - footerH;
  const entryGap = 14;
  const footnotes = getUnlockedArchitectFootnotes();
  let contentH = 0;

  footnotes.forEach((footnote, index) => {
    const lines = wrapLines(footnote.text, 62);
    const entryH = 28 + Math.max(1, lines.length) * 14 + 14;
    contentH += entryH;
    if (index < footnotes.length - 1) contentH += entryGap;
  });

  return {
    PX, PY, PW, PH,
    headerH,
    footerH,
    viewX: PX + 18,
    viewY,
    viewW: PW - 36,
    viewH,
    contentH,
    maxScroll: Math.max(0, contentH - viewH),
    entryGap,
    footnotes,
  };
}

function clampFootnoteLedgerScroll() {
  const metrics = getFootnoteLedgerMetrics();
  st.footnoteLedgerScroll = clamp(st.footnoteLedgerScroll || 0, 0, metrics.maxScroll);
  return metrics;
}

function scrollFootnoteLedger(delta) {
  const metrics = clampFootnoteLedgerScroll();
  if (metrics.maxScroll <= 0) {
    st.footnoteLedgerScroll = 0;
    clearFootnoteLedgerFocus();
    return;
  }
  st.footnoteLedgerScroll = clamp((st.footnoteLedgerScroll || 0) + delta, 0, metrics.maxScroll);
  clearFootnoteLedgerFocus();
}

function drawFootnoteLedger() {
  rect(0, 0, W, H, 'rgba(6,8,14,0.95)');
  const metrics = clampFootnoteLedgerScroll();
  const { PX, PY, PW, PH, viewX, viewY, viewW, viewH, footnotes, contentH, maxScroll, entryGap } = metrics;
  const latestFootnote = getLatestUnlockedArchitectFootnote();
  const latestUnreadFootnote = getLatestUnreadArchitectFootnote();
  const previewFootnote = latestUnreadFootnote || latestFootnote;
  const focusedFootnote = footnotes.find(footnote => footnote.id === st.footnoteLedgerFocusId) || null;
  const unreadCount = getUnreadArchitectFootnoteIds().length;
  const focusedFootnoteIsUnread = focusedFootnote ? isArchitectFootnoteUnread(focusedFootnote.id) : false;

  const panelGrad = X.createLinearGradient(PX, PY, PX, PY + PH);
  panelGrad.addColorStop(0, '#17110b');
  panelGrad.addColorStop(0.45, '#100b06');
  panelGrad.addColorStop(1, '#0b0804');
  roundRectPath(X, PX, PY, PW, PH, 10);
  X.fillStyle = panelGrad;
  X.fill();
  X.strokeStyle = '#c8a84b';
  X.lineWidth = 2;
  X.stroke();

  X.strokeStyle = 'rgba(200,168,75,0.22)';
  X.lineWidth = 1;
  roundRectPath(X, PX + 6, PY + 6, PW - 12, PH - 12, 8);
  X.stroke();

  txt('ARCHITECT FOOTNOTE LEDGER', W / 2, PY + 22, 11, '#c8a84b', false);
  txt('Unlocked marginalia, preserved as a scrollable civic record.', W / 2, PY + 42, 5, '#8a6e2a', false);
  txt(`${footnotes.length} / ${ARCHITECT_FOOTNOTES.length} UNLOCKED`, PX + 22, PY + 62, 5, COL.cyan, false, 'left');
  txt(unreadCount > 0 ? `${unreadCount} NEW` : 'ALL READ', PX + PW / 2, PY + 62, 5, unreadCount > 0 ? COL.gold : COL.dim, false);
  txt('Mouse wheel / ↑↓ to scroll', PX + PW - 22, PY + 62, 5, '#b8a374', false, 'right');

  const latestPreviewText = previewFootnote
    ? previewFootnote.text.replace(/^\d+\.\s*/, '')
    : 'No recovered marginalia yet. Continue the round and the archive will begin answering back.';
  const focusedPreviewText = focusedFootnote ? focusedFootnote.text.replace(/^\d+\.\s*/, '') : latestPreviewText;
  const deskH = 74;
  rect(PX + 18, PY + 78, PW - 36, deskH, 'rgba(200,168,75,0.08)', 8, unreadCount > 0 ? 'rgba(255,215,0,0.3)' : 'rgba(200,168,75,0.18)', unreadCount > 0 ? 2 : 1);
  txt(focusedFootnote ? 'CURRENTLY OPEN' : unreadCount > 0 ? 'LATEST UNREAD ENTRY' : 'LATEST FILED ENTRY', PX + 32, PY + 92, 4.5, focusedFootnote ? COL.cyan : unreadCount > 0 ? COL.gold : '#b8a374', false, 'left');
  txt((focusedFootnote || previewFootnote) ? `#${(focusedFootnote || previewFootnote).id.toString().padStart(2, '0')}` : 'ARCHIVE IDLE', PX + PW - 32, PY + 92, 4.5, (focusedFootnote || previewFootnote) ? COL.cyan : COL.dim, false, 'right');
  txt(wrapLines(focusedPreviewText, 70)[0] || '', PX + 32, PY + 108, 4.5, '#d4d8dd', false, 'left');
  if (focusedFootnote) {
    txt(focusedFootnoteIsUnread ? 'OPEN NOW • CLICK AGAIN OR PRESS ENTER TO FILE THIS ENTRY' : 'OPEN FILE • PRESS L TO JUMP TO THE MOST RELEVANT ENTRY', PX + 32, PY + 122, 4.5, focusedFootnoteIsUnread ? COL.gold : '#b8a374', false, 'left');
    txt(focusedFootnoteIsUnread ? 'Unread state remains until you deliberately file it.' : 'This file is already cleared from the unread stack.', PX + 32, PY + 136, 4.5, focusedFootnoteIsUnread ? '#d4c27e' : '#8c9298', false, 'left');
  } else {
    txt(unreadCount > 0 ? 'Select a file once to open it. Select it again to file it.' : 'Newest filed material is staged here for review.', PX + 32, PY + 122, 4.5, '#b8a374', false, 'left');
    txt(unreadCount > 0 ? 'Unread material stays marked until you deliberately clear each entry.' : 'Press LATEST to jump to the newest recovered note.', PX + 32, PY + 136, 4.5, '#8c9298', false, 'left');
  }

  rect(viewX, viewY, viewW, viewH, 'rgba(0,0,0,0.38)', 8, 'rgba(200,168,75,0.14)', 1);

  X.save();
  X.beginPath();
  X.rect(viewX, viewY, viewW, viewH);
  X.clip();

  const baseY = viewY + 14 - (st.footnoteLedgerScroll || 0);
  if (!footnotes.length) {
    txt('No unlocked footnotes yet.', W / 2, viewY + viewH / 2 - 8, 7, COL.dim, false);
    txt('Keep playing, and the margins will begin speaking.', W / 2, viewY + viewH / 2 + 16, 5, '#8c9298', false);
  } else {
    const unreadIds = new Set(getUnreadArchitectFootnoteIds());
    let y = baseY;
    footnotes.forEach((footnote, index) => {
      const lines = wrapLines(footnote.text, 62);
      const actionHintLines = [];
      const isUnread = unreadIds.has(footnote.id);
      const isFocused = st.footnoteLedgerFocusId === footnote.id;
      if (isFocused && isUnread) actionHintLines.push('OPEN NOW — CLICK AGAIN OR PRESS ENTER TO FILE');
      else if (isFocused) actionHintLines.push('OPEN FILE — ALREADY FILED');
      else if (isUnread) actionHintLines.push('CLICK TO OPEN');
      const entryH = 28 + Math.max(1, lines.length) * 14 + 14 + (actionHintLines.length ? 16 : 0);
      const entryY = y;
      const visible = entryY + entryH >= viewY && entryY <= viewY + viewH;

      if (visible) {
        rect(viewX + 10, entryY, viewW - 32, entryH, isFocused ? 'rgba(79,195,247,0.08)' : index % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(255,255,255,0.02)', 6, isFocused ? 'rgba(79,195,247,0.48)' : isUnread ? 'rgba(255,215,0,0.28)' : 'rgba(79,195,247,0.08)', isFocused ? 2 : isUnread ? 2 : 1);
        txt(`#${footnote.id.toString().padStart(2, '0')}`, viewX + 26, entryY + 14, 6, COL.gold, false, 'left');
        if (isUnread) txt('NEW', viewX + viewW - 136, entryY + 14, 5, COL.gold, false, 'right');
        if (isFocused) txt('OPEN', viewX + viewW - 88, entryY + 14, 5, COL.cyan, false, 'right');
        txt('ARCHITECT', viewX + viewW - 48, entryY + 14, 5, COL.cyan, false, 'right');
        lines.forEach((line, lineIndex) => {
          txt(line, viewX + 26, entryY + 34 + lineIndex * 14, 5, '#d4d8dd', false, 'left');
        });
        if (actionHintLines.length) {
          txt(actionHintLines[0], viewX + 26, entryY + entryH - 12, 4.25, isFocused && isUnread ? COL.gold : isFocused ? '#8c9298' : '#b8a374', false, 'left');
        }
      }

      y += entryH + entryGap;
    });
  }
  X.restore();

  if (maxScroll > 0) {
    const trackX = PX + PW - 18;
    const trackY = viewY + 10;
    const trackH = viewH - 20;
    const thumbH = Math.max(26, trackH * (viewH / Math.max(viewH, contentH)));
    const thumbY = trackY + ((trackH - thumbH) * ((st.footnoteLedgerScroll || 0) / maxScroll));
    rect(trackX, trackY, 6, trackH, 'rgba(255,255,255,0.08)', 3);
    rect(trackX, thumbY, 6, thumbH, 'rgba(255,215,0,0.8)', 3);
  }

  // USER-PLAYTEST-FIX — buttons raised clear of the panel edge; the ESC hint sits
  // in its own strip below them in a readable gold instead of near-black.
  const btnY = PY + PH - 44;
  drawButton(PX + 18, btnY, 132, 24, '↑  SCROLL', true, COL.cyan);
  drawButton(PX + 160, btnY, 132, 24, '↓  SCROLL', true, COL.cyan);
  drawButton(PX + 302, btnY, 132, 24, 'LATEST', true, unreadCount > 0 ? COL.gold : '#b8a374');
  drawButton(PX + PW - 126, btnY, 108, 24, 'BACK', true, '#8a6e2a');
  txt(unreadCount > 0 ? 'ESC returns • OPEN ONCE, FILE ON SECOND CLICK / ENTER' : 'ESC returns • LATEST jumps to newest file', W / 2, PY + PH - 10, 4.5, '#c8a84b', false);
}

function clickFootnoteLedger(mx, my) {
  const metrics = clampFootnoteLedgerScroll();
  const { PX, PY, PW, PH, viewX, viewY, viewW, viewH, footnotes, entryGap } = metrics;
  const btnY = PY + PH - 44; // USER-PLAYTEST-FIX — matches raised button row

  if (mx > PX + 18 && mx < PX + 150 && my > btnY && my < btnY + 24) {
    scrollFootnoteLedger(-110);
    playClick();
    return true;
  }
  if (mx > PX + 160 && mx < PX + 292 && my > btnY && my < btnY + 24) {
    scrollFootnoteLedger(110);
    playClick();
    return true;
  }
  if (mx > PX + 302 && mx < PX + 434 && my > btnY && my < btnY + 24) {
    const focused = focusLatestUnreadArchitectFootnote() || focusLatestArchitectFootnote();
    if (focused) playClick();
    return true;
  }
  if (mx > PX + PW - 126 && mx < PX + PW - 18 && my > btnY && my < btnY + 24) {
    transitionTo('menu');
    playClick();
    return true;
  }
  if (mx < PX || mx > PX + PW || my < PY || my > PY + PH) {
    transitionTo('menu');
    playClick();
    return true;
  }

  if (mx >= viewX && mx <= viewX + viewW && my >= viewY && my <= viewY + viewH) {
    let y = viewY + 14 - (st.footnoteLedgerScroll || 0);
    const unreadIds = new Set(getUnreadArchitectFootnoteIds());
    for (let i = 0; i < footnotes.length; i++) {
      const footnote = footnotes[i];
      const lines = wrapLines(footnote.text, 62);
      const isUnread = unreadIds.has(footnote.id);
      const isFocused = st.footnoteLedgerFocusId === footnote.id;
      const entryH = 28 + Math.max(1, lines.length) * 14 + 14 + ((isFocused || isUnread) ? 16 : 0);
      const entryY = y;
      const entryX = viewX + 10;
      const entryW = viewW - 32;
      if (mx >= entryX && mx <= entryX + entryW && my >= entryY && my <= entryY + entryH) {
        if (isFocused) {
          const didMarkRead = markArchitectFootnoteRead(footnote.id);
          clearFootnoteLedgerFocus();
          const focused = focusLatestUnreadArchitectFootnote() || focusLatestArchitectFootnote();
          if (didMarkRead || focused) playClick();
        } else {
          const focused = jumpFootnoteLedgerToId(footnote.id, 'center');
          if (focused) playClick();
        }
        return true;
      }
      y += entryH + (i < footnotes.length - 1 ? entryGap : 0);
    }
  }

  return true;
}

// CS-10 PERF: hoisted the terminal-screen suppression set so drawArchitectFootnote
// (called every frame from drawScreen) no longer rebuilds an 8-element array + runs
// a linear .includes() each frame. Same screens suppressed as before.
const FOOTNOTE_SUPPRESS_SCREENS = new Set([
  'boot', SCREEN.FOOTNOTES, SCREEN.MAIN_MENU, SCREEN.EPILOGUE, SCREEN.IPO,
  'spoon_ceremony', 'credits', 'gameover'
]);

function drawArchitectFootnote() {
  if (!st.currentFootnote || FOOTNOTE_SUPPRESS_SCREENS.has(st.screen)) return;
  const life = Math.min(1.0, st.footnoteTimer, ARCHITECT_FOOTNOTE_DISPLAY_TIME - st.footnoteTimer);
  const alpha = clamp(life * 2, 0, 1);
  const lines = wrapLines(st.currentFootnote.text, 90).slice(0, 6);
  const boxW = W - 40;
  const boxH = 22 + lines.length * 12;
  const boxX = 20;
  const boxY = H - boxH - 10;

  X.save();
  X.globalAlpha = alpha * 0.92;
  rect(boxX, boxY, boxW, boxH, 'rgba(0,0,0,0.82)', 6, 'rgba(255,215,0,0.18)', 1);
  txt(`ARCHITECT FOOTNOTE #${st.currentFootnote.id}`, W / 2, boxY + 10, 5.5, COL.cyan, false);
  lines.forEach((line, idx) => txt(line, W / 2, boxY + 24 + idx * 12, 5, COL.dim, false));
  X.restore();
}

function getArchitectDeskCardRect() {
  // USER-PLAYTEST-FIX — slightly smaller and pushed right so it never brushes the menu grid
  return { x: W - 172, y: 190, w: 156, h: 146 };
}

// SkyDisorder — The menu.

function getMenuItems() {
  const items = [st.runActive ? { label: 'CONTINUE RUN', action: 'continue', color: COL.gold } : { label: 'NEW RUN', action: 'new', color: COL.grn }];
  if (st.runActive) items.push({ label: st.menuSure > st.time ? 'SURE? CLICK AGAIN' : 'NEW RUN', action: 'new', color: st.menuSure > st.time ? COL.red : COL.grn });
  const unread = getUnreadArchitectFootnoteIds().length;
  items.push(
    { label: 'WORLD MAP', action: 'worldmap', color: COL.cyan }, { label: 'JOB FAIR', action: 'jobfair', color: COL.cyan }, { label: 'BENCH', action: 'bench', color: COL.cyan }, { label: 'MARKET', action: 'shop', color: COL.cyan },
    { label: 'ARCADE & CAMP', action: 'arcade', color: COL.pink }, { label: 'WATCH MODE', action: 'watch', color: COL.pink }, { label: 'REPO', action: 'repo', color: COL.pink },
    { label: unread ? `FOOTNOTES: ${unread} NEW` : 'FOOTNOTES', action: 'footnotes', color: COL.gold }, { label: 'LEADERBOARD', action: 'leaderboard', color: COL.gold }, { label: 'SETTINGS', action: 'settings', color: COL.pale }, { label: 'CREDITS', action: 'credits', color: COL.pale });
  return items;
}

/** The pages about a company need a company: the first visit founds one. */
function needRun() { if (!st.runActive) { const { menuIndex } = st; startNewRun(1, true); st.menuIndex = menuIndex; } }
/** Back to where the run stopped: the hole, or whoever comes after a finished one. */
function continueRun() {
  if (!st.runActive) { startNewRun(1); return; } playClick();
  if (st.currentReviewTemplate) st.screen = 'review'; else if (st.currentPitch) st.screen = 'pitch'; else if (st.currentBureaucracyEvent) st.screen = 'bureaucracy';
  else if (!st.golf && st.totalHolesCleared) resolvePostHole(); else Golf.tee();
}

const MENU_ACTIONS = {
  new() { if (st.runActive && !(st.menuSure > st.time)) { st.menuSure = st.time + 3; playClick(); return; } startNewRun(1); },
  continue: continueRun,
  worldmap() { needRun(); transitionTo('worldmap'); }, bench() { needRun(); transitionTo('bench'); }, shop() { needRun(); transitionTo('shop'); },
  jobfair() { needRun(); transitionTo('jobfair'); },
  watch() { if (!st.watch || st.watch.phase !== 'sim') createWatchMatch(); transitionTo('watch'); },          // a match that is running, with a bet on it or not, is gone on with
  footnotes() { st.footnoteLedgerScroll = 0; showLatestFootnote(); transitionTo('footnotes'); },
  preview_epilogue() { st.previewOverlay = 'epilogue'; st.gameOverCeremony = buildPreviewCeremony(); st.screen = SCREEN.EPILOGUE; },
  preview_spoon() { st.previewOverlay = 'spoon'; st.currentSpoon = CEREMONIAL_SPOONS[CEREMONIAL_SPOONS.length - 1]; st.screen = 'spoon_ceremony'; },
};
function menuAction(action) { if (Object.hasOwn(MENU_ACTIONS, action)) MENU_ACTIONS[action](); else transitionTo(action); if (action !== 'new' && action !== 'continue') playClick(); }

/** With LARGE TEXT: the items two by two, and under them what stands beside them otherwise. */
function drawLargeMenu(items) {
  txt('SKYDISORDER', W / 2 + 3, 46, 58, '#5b1d7a', false); txt('SKYDISORDER', W / 2, 42, 58, COL.yel); small('THE OZARK AMBITION CORRIDOR: A GOLF ARCADE', W / 2, 92, 36, COL.cyan, 'center', true); UI.open('menu', 116);
  items.forEach((item, i) => {
    const alone = i === 0 && items.length % 2 === 1, on = st.menuIndex === i, { x, y, w } = alone ? { x: 0, y: UI.take(34, 7), w: LARGE.wide } : UI.at(0, 0, 228, 34);
    UI.button(x, y, w, 34, item.label, () => { st.menuIndex = i; menuAction(item.action); }, { on: on || i === 0, color: item.color, px: 23, pulse: on, who: item.action });
  });
  const glass = (rows, edge, fill, least = 0) => { const px = 21, all = rows.flatMap(([text, color]) => smallLines(text, px, LARGE.wide - 28).map(t => [t, color])), h = Math.max(least, all.length) * 20 + 16, y = UI.take(h, 8), at = y + (h - all.length * 20) / 2 + 10; rect(0, y, LARGE.wide, h, fill || 'rgba(12,7,26,.84)', 7, edge || COL.line, 1.5); all.forEach(([t, color], i) => small(t, 14, at + i * 20, px, color)); return { y, h }; };
  const world = getWorld(), note = getRelevantArchitectFootnote(), unread = getUnreadArchitectFootnoteIds().length, best = st.leaderboard[0]; UI.take(2);
  glass(st.runActive ? [['THE FIRM', COL.cyan], [`World ${world.id}, hole ${st.holeInWorld}. ${st.strikes} of ${st.maxStrikes} strikes`, '#fff'], [`${dollars(st.money)}, quarter ${st.quarter}, ${FUNDING_ROUNDS[st.funding]}`, COL.grn], [`Reputation ${Math.round(st.reputation)}, hype ${Math.round(st.hype)}, audit risk ${Math.round(st.auditRisk)}`, COL.pale]]
    : [['NO COMPANY YET', COL.cyan], ['Found one, golf thy way through eight worlds of finance, and ring the bell at the end.', COL.pale], [DIALOGUE.title, COL.mute]]);
  const desk = glass([["ARCHITECT'S DESK", COL.gold], [note ? noteText(note) : 'No marginalia yet. He is watching the first tee.', '#e6dfd2'], [unread ? `${unread} new: open` : 'open the ledger', unread ? COL.gold : COL.mute]], unread ? COL.gold : COL.line, 'rgba(28,18,10,.88)'); UI.area(0, desk.y, LARGE.wide, desk.h, () => menuAction('footnotes'));
  glass([[`${st.worldsUnlocked.length} of ${WORLDS.length} worlds seen, ${best ? `best score ${commas(best.score)}` : 'no score yet'}, lifetime wealth ${dollars(st.wealth)}`, COL.pale], [st.storyLog[0] || 'No fresh scandal yet.', COL.gold], ['Arrows and ENTER, or click', COL.mute]]);
  glass([[DIALOGUE.marquee[Math.floor(st.time / 5) % DIALOGUE.marquee.length], COL.gold]], COL.line, '', 2);                  // a new one every five seconds: two lines high for all of them, or the page would jump
}

let menuGlow = null;
function drawMenu() {
  UI.begin(); drawBackground(); rect(0, 0, W, H, 'rgba(8,4,20,.46)'); const items = getMenuItems(); if (large()) { rect(0, 0, W, H, 'rgba(8,4,20,.5)'); drawLargeMenu(items); return; }
  if (!menuGlow) { menuGlow = X.createRadialGradient(W / 2, 62, 10, W / 2, 62, 230); menuGlow.addColorStop(0, 'rgba(255,200,40,.30)'); menuGlow.addColorStop(1, 'rgba(255,120,0,0)'); }
  X.fillStyle = menuGlow; X.fillRect(0, 0, W, 300); const pulse = st.settings.calm ? 1 : 1 + Math.sin(st.time * 3.2) * 0.02; X.save(); X.translate(W / 2, 58); X.scale(pulse, pulse); txt('SKYDISORDER', 3, 4, 42, '#5b1d7a', false); txt('SKYDISORDER', 0, 0, 42, COL.yel); X.restore();
  small('THE OZARK AMBITION CORRIDOR: A GOLF ARCADE', W / 2, 98, 24, COL.cyan, 'center', true); plate(120, 114, W - 240, 28); const motto = DIALOGUE.marquee[Math.floor(st.time / 5) % DIALOGUE.marquee.length]; small(motto, W / 2, 128, Math.min(18, 498 / (motto.length * readWide)), COL.gold, 'center');

  items.forEach((item, i) => {
    const wide = i === 0 && items.length % 2 === 1, slot = items.length % 2 === 1 ? (i ? i + 1 : 0) : i, on = st.menuIndex === i; UI.button(193 + (slot % 2) * 186, 158 + (slot >> 1) * 41, wide ? 364 : 178, 34, item.label, () => { st.menuIndex = i; menuAction(item.action); }, { on: on || i === 0, color: item.color, px: 23, pulse: on });
  });

  plate(14, 158, 166, 198); if (st.runActive) {
    const world = getWorld(); small('THE FIRM', 26, 174, 20, COL.cyan); [[`World ${world.id}, hole ${st.holeInWorld}`, '#fff'], [dollars(st.money), COL.grn], [`Q${st.quarter}, ${FUNDING_ROUNDS[st.funding]}`, COL.gold], [`${st.strikes} of ${st.maxStrikes} strikes`, st.strikes ? COL.ora : COL.pale]].forEach(([t, c], i) => small(t, 26, 197 + i * 21, 19, c));
    [['Reputation', st.reputation, COL.cyan], ['Hype', st.hype, COL.pink], ['Audit risk', st.auditRisk, st.auditRisk < 40 ? COL.grn : COL.red]].forEach(([t, v, c], i) => { small(t, 26, 286 + i * 23, 17, COL.mute); GolfHud.bar(104, 283 + i * 23, 64, v / 100, c); });
  } else { small('NO COMPANY YET', 26, 174, 20, COL.cyan); smallWrap(st.time % 24 < 14 ? 'Found one, golf thy way through eight worlds of finance, and ring the bell at the end.' : DIALOGUE.title, 26, 200, 19, 146, COL.pale, 'left', 9); }

  // the desk has room for nine lines, a longer note comes in smaller letters, and for the longest of all the desk itself gets longer
  const note = getRelevantArchitectFootnote(), unread = getUnreadArchitectFootnoteIds().length, says = note ? noteText(note) : 'No marginalia yet. He is watching the first tee.', px = smallLines(says, 17, 146).length > 9 ? 16 : 17, more = Math.max(0, smallLines(says, px, 146).length - 9) * px * 0.92;
  plate(570, 158, 166, 198 + more, unread ? COL.gold : COL.line, 'rgba(28,18,10,.88)'); small("ARCHITECT'S DESK", 582, 174, 20, COL.gold); smallWrap(says, 582, 198, px, 146, '#e6dfd2', 'left', 99); small(unread ? `${unread} new: open` : 'open the ledger', 653, 340 + more, 18, unread ? COL.gold : COL.mute, 'center');
  UI.area(570, 158, 166, 198 + more, () => { st.menuIndex = items.findIndex(item => item.action === 'footnotes'); menuAction('footnotes'); });

  plate(14, 450, 722, 96);                                                          // behind the menu stands the sky of the world the run is in, and some of them are light
  const best = st.leaderboard[0]; small(`${st.worldsUnlocked.length} of ${WORLDS.length} worlds seen   ${best ? `best score ${commas(best.score)}` : 'no score yet'}   lifetime wealth ${dollars(st.wealth)}`, W / 2, 466, 20, COL.pale, 'center'); smallWrap(st.storyLog[0] || 'No fresh scandal yet.', W / 2, 491, 18, 680, COL.mute, 'center', 2); small('arrows and ENTER, or click', W / 2, 533, 17, COL.mute, 'center');
}

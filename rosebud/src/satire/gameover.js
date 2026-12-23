// SkyDisorder — The end of a run, in three acts: the report, the ledger, the verdict.

/** Back to the menu. What was shown stays as it is while it fades. */
function leaveCeremony() { st.returnTo = st.previewOverlay = null; playClick(); transitionTo('menu'); }

function drawGameOver() {
  const c = st.gameOverCeremony, act = c ? st.ceremonyPhase : 0;
  if (act === 0) drawFinalReport(c); else if (act === 1) drawLedgerSpeaks(c); else drawVerdict(c);
}

function drawFinalReport(c) {
  const debt = st.liquidationSummary, why = st.boardMessage || 'The board won.'; let y = 100; sheet(debt ? 'LIQUIDATION WRIT' : 'GAME OVER', debt ? COL.gold : COL.red, 125, 34, W - 250);
  y += smallWrap(why, W / 2, y, 24, 450, COL.ora, 'center', 3) * 22 + 8;
  if (debt) { y += smallWrap(debt.flavor, W / 2, y, 19, 450, '#ffd7a1', 'center', 3) * 17.5 + 4; small(`Debt recovered: ${dollars(debt.principal + debt.interest)}, ${dollars(debt.interest)} of it interest`, W / 2, y, 19, COL.red, 'center'); y += 26; }
  [['Score', commas(st.score)], ['Cash', debt ? '$0, seized' : dollars(st.money)], ['Equity', debt ? '0%, diluted' : `${Math.round(st.equity)}%`], ['Funding', FUNDING_ROUNDS[st.funding]], ['World', getWorld().name], ['Holes', `${st.totalHolesCleared}, ${GolfHud.toPar(st.toPar || 0).toLowerCase()}`], ['Quarter', st.quarter], ['Reputation and hype', `${Math.round(st.reputation)} and ${Math.round(st.hype)}`]]
    .forEach(([label, value], i) => { small(label, 160, y + i * 25, 22, COL.pale); small(String(value), 590, y + i * 25, 22, '#fff', 'right'); });
  const place = st.leaderboard.findIndex(e => e.score === st.score) + 1; if (place) small(place === 1 ? 'Thy best run so far' : `Number ${place} of thy best runs`, W / 2, 452, 21, COL.gold, 'center');
  UI.button(W / 2 - 205, 472, 200, 40, 'NEW RUN', () => startNewRun(1), { px: 26, key: 'n', color: COL.grn }); UI.button(W / 2 + 5, 472, 200, 40, c ? 'SEE THE LEDGER' : 'TO THE MENU', () => { if (!c) { leaveCeremony(); return; } st.ceremonyPhase = 1; playClick(); }, { on: true, px: 24, key: ' |Enter' }); UI.hot('Escape', leaveCeremony);
}

function drawLedgerSpeaks(c) {
  sheet('THE LEDGER SPEAKS', '#e6c766', 95, 24, W - 190); small('A final accounting of thy political standing', W / 2, 76, 20, '#c4b083', 'center');
  [[c.topFaction, c.topVal, 'THINKS BEST OF THEE', COL.grn, 115], [c.bottomFaction, c.bottomVal, 'THINKS WORST OF THEE', COL.red, 385]].forEach(([name, v, what, tint, x]) => { rect(x, 94, 250, 54, 'rgba(255,255,255,.05)', 7, tint, 1.5); small(what, x + 125, 109, 17, tint, 'center'); small(`${name} ${signed(v)}`, x + 125, 131, Math.min(23, 236 / ((name.length + 4) * readWide)), '#fff', 'center'); });
  drawStandings(c.ledger, 125, 172, 500, 23.5);
  small(`Patrons: ${c.patrons.join(', ') || 'none secured.'}`, W / 2, 440, Math.min(19, 530 / ((c.patrons.join(', ').length + 10) * readWide)), COL.gold, 'center'); small(`Blood feuds: ${c.feuds.join(', ') || 'none declared. Remarkable.'}`, W / 2, 461, Math.min(19, 530 / ((c.feuds.join(', ').length + 14) * readWide)), c.feuds.length ? COL.red : COL.mute, 'center');
  UI.button(W / 2 - 110, 482, 220, 40, 'HEAR THE VERDICT', () => { st.ceremonyPhase = 2; playSuccess(); }, { on: true, px: 25, key: ' |Enter', color: '#e6c766' }); UI.hot('Escape', leaveCeremony);
}

function drawVerdict(c) {
  const { title, desc, color } = c.identity, glow = st.settings.calm ? 0.7 : 0.55 + 0.25 * Math.sin(st.time * 1.8); let y = 134;
  UI.begin(); drawBackground(); rect(0, 0, W, H, 'rgba(8,4,20,.82)'); X.save(); X.globalAlpha = 0.14; X.fillStyle = color; X.fillRect(0, 0, W, H); X.restore(); plate(48, 40, W - 96, 436, `rgba(230,199,102,${glow.toFixed(2)})`, 'rgba(14,9,6,.6)', 10);
  small('QUILLHAVEN HATH JUDGED THEE', W / 2, 76, 27, '#e6c766', 'center'); for (const line of wrapLines(title, 24)) { txt(line, W / 2, y, 19, color); y += 32; }
  y += 14; y += smallWrap(desc, W / 2, y, 24, 560, '#e6d6a6', 'center', 8) * 22 + 14;
  if (c.patrons.length) y += smallWrap(`Allied: ${c.patrons.join(', ')}`, W / 2, y, 19, 580, COL.grn, 'center', 2) * 17.5 + 4; if (c.feuds.length) smallWrap(`Enemies: ${c.feuds.join(', ')}`, W / 2, y, 19, 580, COL.red, 'center', 2);
  if (!st.runActive) UI.button(W / 2 - 205, 492, 200, 40, 'NEW RUN', () => startNewRun(1), { px: 26, key: 'n', color: COL.grn }); UI.button(st.runActive ? W / 2 - 100 : W / 2 + 5, 492, 200, 40, 'TO THE MENU', leaveCeremony, { on: true, px: 25, key: ' |Enter|Escape', color: COL.gold });
}

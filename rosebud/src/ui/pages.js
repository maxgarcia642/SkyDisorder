// SkyDisorder — Settings, records and credits.

/** key: how it is saved. What is not simply on or off has its choices, and a word for each. */
const TOGGLES = [
  ['music', 'MUSIC', 'The Quillhaven Court Minstrel, hummed live'],
  ['sfx', 'SOUNDS', 'Clubs, crowds and paperwork'],
  ['steady', 'STEADY SWING', 'One press sets the power, the ball flies straight'],
  ['calm', 'CALM MOTION', 'No shaking, no fly-over, no blinking, fewer particles'],
  ['slowText', 'SLOW READING', 'Every line stays up twice as long'],
  ['large', 'LARGE TEXT', 'All of it half as large again. Long pages scroll'],
  ['contrast', 'HIGH CONTRAST', 'Bright letters on black, and clear edges'],
  ['hold', 'HOLD TO SWING', 'One press a shot: hold the button, let go at the mark'],
  ['level', 'MINI-GAMES', 'How hard the cabinets are, in every place', { easy: 'EASY', normal: 'NORMAL', hard: 'HARD' }],
  ['skipGames', 'SKIP MINI-GAMES', 'No warm-up, no review in mid-air. Nothing is lost'],
];
/** The next choice of a setting. The row that was pressed stays in sight when the page gets longer. */
function turnSetting(key, choices) {
  const all = choices ? Object.keys(choices) : [false, true]; st.settings[key] = all[(all.indexOf(st.settings[key]) + 1) % all.length]; FLOW.want = key; saveMeta(); playClick();
}
function drawSettings() {
  sheet('SETTINGS', COL.cyan, 40, 22);
  TOGGLES.forEach(([key, name, what, choices], i) => {
    const { x, y, w } = UI.at(56 + Math.floor(i / 5) * 327, 62 + (i % 5) * 58, 311, 50, 6), now = st.settings[key], on = now === true, color = choices ? COL.cyan : on ? COL.grn : COL.mute;
    small(name, x, y + 11, 24, '#fff'); smallWrap(what, x, y + 29, 17, w - 90, COL.mute, 'left', 2, 15); UI.button(x + w - 80, y + 7, 80, 34, choices ? choices[now] : on ? 'ON' : 'OFF', () => turnSetting(key, choices), { on, color, px: 24, key: String((i + 1) % 10), who: key });
  });
  const pick = (c) => { st.caddy = c; playClick(); saveRun(); }, mine = CADDIES.findIndex(c => c.name === st.caddy.name);
  UI.line('THY CADDY', 56, 363, 24, COL.gold); UI.line('talks while the ball is in the air. C: the next one', 694, 363, 19, COL.mute, 'right'); UI.hot('c', () => pick(CADDIES[(mine + 1) % CADDIES.length]));
  CADDIES.forEach((c, i) => { const { x, y, w } = UI.at(56 + (i % 3) * 215.5, 378 + Math.floor(i / 3) * 38, 207, 32); UI.button(x, y, w, 32, c.name, () => pick(c), { on: i === mine, color: COL.gold, px: 21 }); });
  UI.text(`"${getCurrentCaddyTip()}"`, W / 2, 467, 21, 620, '#d6c79a', 'center', 2);
  if (UNSAVED.size) UI.text('NOT SAVED: this browser\'s storage is full or blocked.', 694, 510, 17, 212, COL.red, 'right', 2); else UI.line(`${BAND.log.length} line${BAND.log.length === 1 ? '' : 's'} to read again`, 694, 518, 19, COL.mute, 'right');
  UI.foot(56, 502, 200, 32, 'WHAT WAS SAID', () => { st.saidScroll = 0; playClick(); transitionTo('said'); }, { px: 21, color: COL.cyan, key: 'h' }); backButton(undefined, 'DONE');
}
// ── what was said ────────────────────────────────────────────────────────────────────────
/** What was said, the newest on top, to be read in peace. → { list: [{ line, lines, y, h }], most: how far it scrolls } */
function saidPage() {
  let y = 8; const { w, px, step } = NOTES;
  const list = BAND.log.slice().reverse().map(line => { const lines = wrapLines(line.text, Math.floor((w - 74) / (px * readWide))), at = { line, lines, y, h: 14 + lines.length * step }; y += at.h + 6; return at; });
  return { list, most: Math.max(0, y - NOTES.h) };
}
function scrollSaid(by) { st.saidScroll = clamp((st.saidScroll || 0) + by, 0, saidPage().most); }
function drawSaid() {
  const { list, most } = saidPage(), { x, y, w, h, px, step } = NOTES, by = st.saidScroll = clamp(st.saidScroll || 0, 0, most);
  page('WHAT WAS SAID', COL.cyan, `${list.length} line${list.length === 1 ? '' : 's'}`, 'newest first'); const back = () => { playClick(); transitionTo('settings'); };
  UI.line(list.length < SAID_MOST ? 'Every line since the game was opened, whole.' : `The last ${SAID_MOST} lines, whole. Older ones are not kept.`, W / 2, 64, 19, COL.mute, 'center');
  if (FLOW.on) {                                                                          // with LARGE TEXT the whole page scrolls
    for (const { line } of list) { const lines = smallLines(line.text, px, LARGE.wide - 24), high = 14 + lines.length * step, top = UI.take(high); rect(0, top, LARGE.wide, high, 'rgba(255,255,255,.06)', 6); lines.forEach((text, i) => small(text, 12, top + 7 + step / 2 + i * step, px, line.color)); }
    if (!list.length) UI.line('Nothing has been said yet.', 0, 0, 26, COL.pale, 'center'); backButton(back); return;
  }
  plate(x, y, w, h, COL.cyan, 'rgba(10,14,26,.95)', 8); X.save(); X.beginPath(); X.rect(x + 2, y + 2, w - 4, h - 4); X.clip();
  for (const at of list) { const top = y + at.y - by; if (top + at.h < y || top > y + h) continue; rect(x + 10, top, w - 40, at.h, 'rgba(255,255,255,.045)', 6); at.lines.forEach((text, i) => small(text, x + 24, top + 7 + step / 2 + i * step, px, at.line.color)); }
  X.restore(); if (!list.length) small('Nothing has been said yet.', W / 2, 280, 26, COL.pale, 'center');
  if (most > 0) { const long = Math.max(30, h * h / (most + h)); rect(x + w - 20, y + 8, 7, h - 16, 'rgba(255,255,255,.1)', 3); rect(x + w - 20, y + 8 + (h - 16 - long) * by / most, 7, long, COL.cyan, 3); }
  UI.button(34, 502, 90, 32, 'UP', () => { scrollSaid(-220); playClick(); }, { px: 21, off: by <= 0, color: COL.cyan }); UI.button(132, 502, 90, 32, 'DOWN', () => { scrollSaid(220); playClick(); }, { px: 21, off: by >= most, color: COL.cyan });
  backButton(back);
}

const RANK_COLORS = ['#ffd54a', '#d6dde8', '#e0a070'];
function drawLeaderboard() {
  page('LEADERBOARD', COL.gold); if (!st.leaderboard.length) { UI.line('No runs yet.', W / 2, 260, 30, COL.pale, 'center'); UI.line('Go and collapse a startup beautifully.', W / 2, 292, 22, COL.mute, 'center'); backButton(); return; }
  if (FLOW.on) {                                                                          // nine columns do not fit in large letters: three lines a run
    st.leaderboard.slice(0, 12).forEach((e, i) => {
      const y = UI.take(76), row = (words, at, px, color) => small(words.filter(Boolean).join('   '), 12, y + at, px, color); rect(0, y, LARGE.wide, 76, i % 2 ? 'rgba(255,255,255,.03)' : 'rgba(255,255,255,.07)', 6);
      small(String(i + 1), 12, y + 17, 26, RANK_COLORS[i] || COL.mute); small(`score ${commas(e.score || 0)}`, 50, y + 17, 26, '#fff'); small(dollars(e.money || 0), LARGE.wide - 12, y + 17, 23, COL.grn, 'right');
      row([e.holes == null ? '' : `${e.holes} hole${e.holes === 1 ? '' : 's'}`, e.toPar == null ? '' : `${GolfHud.toPar(e.toPar)} to par`, e.world ? `world ${e.world}` : ''], 40, 19, COL.pale); row([e.funding, `quarter ${e.quarter || 1}`, `reputation ${Math.round(e.reputation || 0)}`, `hype ${Math.round(e.hype || 0)}`], 60, 19, COL.pale);
    }); backButton(); return;
  }
  const at = [[60, 'right'], [160, 'right'], [272, 'right'], [328, 'right'], [412, 'right'], [448, 'center'], [524, 'center'], [604, 'center'], [708, 'right']];
  ['', 'SCORE', 'CASH', 'HOLES', 'PAR', 'WORLD', 'ROUND', 'QUARTER', 'REP, HYPE'].forEach((name, i) => small(name, at[i][0], 66, 17, COL.cyan, at[i][1]));
  st.leaderboard.slice(0, 12).forEach((e, i) => {
    const y = 80 + i * 34, row = [i + 1, commas(e.score || 0), dollars(e.money || 0), e.holes ?? '', e.toPar == null ? '' : GolfHud.toPar(e.toPar), e.world ?? '', e.funding || '', e.quarter || 1, `${Math.round(e.reputation || 0)}, ${Math.round(e.hype || 0)}`];
    rect(34, y, 682, 30, i % 2 ? 'rgba(255,255,255,.03)' : 'rgba(255,255,255,.07)', 5); row.forEach((v, k) => small(String(v), at[k][0], y + 16, k < 2 ? 22 : 19, k === 0 ? RANK_COLORS[i] || COL.mute : k === 1 ? '#fff' : COL.pale, at[k][1]));
  });
  backButton();
}

const CREDITS = [
  'SKYDISORDER v6',
  'THE OZARK AMBITION CORRIDOR',
  'THE QUILLHAVEN CLOSING CEREMONY',
  '',
  'Executive Producer: The Committee for Unnecessary Synergy',
  'Ceremonial Spoon Stewardship: Sir Wastrel of the Aggressive Schedule C',
  'Footnotes, Omens, and Margin Architecture: The Architect',
  'Tea, Sanity, and Local Memory: Goodwife Henrietta',
  'Premium Customer Intimacy: Lord Buzzwick and the Mechanical Crow Syndicate',
  'Vibes, Hoodies, and Investor Lighting: Cursor Spectacles',
  'Stealth, Delay, and Soft Furniture: Brother Idleworth',
  'Grinding, Posting, and Legally Distinct Motivation: Brother Hustleworth',
  'Agile Course-Correction Against All Evidence: The Pivot Addict',
  'Blockchain Repositioning Services: The Web3 Re-Pivoter',
  'Metrics, Decrees, and Corrective Sighing: Lady Synergy Karen',
  '',
  'SPECIAL THANKS',
  'To Vastcart, for proving that serenity and market power can share a polo shirt.',
  'To Forgeharvest, for optimizing throughput until the euphemisms became load-bearing.',
  'To the Western Sun-Coast, whose tasteful humility arrived fortnight last in cashmere.',
  'To the Native Hollows, for remaining unimpressed in ways that preserved civilization.',
  'To every Ceremonial Spoon, ethically sourced from the Committee\'s own drawer.',
  '',
  'TOOLS OF THE TRADE',
  'Ball flight after Open-Birdie and golf-ball-flight-sim.',
  'Hills grown with simplex-noise by Jonas Wagner.',
  'Clubs, cups and crowds sounded with ZzFX by Frank Force.',
  '',
  'DISCLAIMER OF FICTIONALITY',
  'All founders, barons, committees, crows, and ceremonial utensils herein are entirely fictional.',
  'Any resemblance to real venture cults, retail empires, logistics duchies, or keynote monasteries is a coincidence of structure, not of naming.',
  'Any resemblance to the Western Sun-Coast is, by decree, a fortnight last coincidence.',
  'No real founders were harmed in the making of Quillhaven, though several were gently observed and professionally paraphrased.',
  'No real locals were mocked. The joke was always the machine, the money, and the people who mistook both for personality.',
  '',
  'POST-CEREMONIAL ACCOUNTING',
  'The Cursor Spectacles would like it noted that thy aura tested exceptionally well in controlled demo conditions.',
  'Brother Idleworth remains pre-launch, pre-clarity, and somehow post-seed.',
  'Sir Wastrel hath declared the losses emotionally profitable.',
  'Lord Buzzwick\'s crows deny all surveillance and request wider camera access.',
  'Lady Synergy Karen hath filed the joy under miscellaneous overhead.',
  'Magistrate Ledger reviewed the vibes and found them insufficiently documented.',
  'The Committee for Unnecessary Synergy convened, recessed, reconvened, and achieved a spoon.',
  'Fortnight last, this all seemed temporary. Quillhaven remembers otherwise.',
  '',
  'ACKNOWLEDGMENTS',
  'To those who build under dashboards, deadlines, and decorative mission statements: we saw you.',
  'To those who kept room in the margins for other people to remain people: that mattered here.',
  'If this strange little city felt warmer than the systems around it, that was not an accident.',
  'Thank you for golfing through the chaos.',
  'Go gently. Keep thy humor. Leave room in the margins for one another.',
];
CREDITS.splice(CREDITS.indexOf('ACKNOWLEDGMENTS'), 0, 'OVERHEARD AT THE LAUNCH PARTY', ...DIALOGUE.credits, '');
/** The lines as they stand on the roll. → { rows: [{ text, y, px, color }], high } */
function creditRoll() {
  const rows = []; let y = 0;
  CREDITS.forEach((line, i) => {
    const head = i === 0 || (!!line && line === line.toUpperCase()), px = i === 0 ? 34 : head ? 27 : 22;
    for (const text of smallLines(line, px, large() ? LARGE.wide : 630)) { rows.push({ text, y, px, color: i === 0 ? COL.gold : head ? COL.cyan : COL.pale }); y += px; }
    y += line ? 7 : 22;
  });
  return { rows, high: y + 130 };
}
function drawCredits() {
  page('CREDITS', COL.gold); const { rows, high } = creditRoll(), k = FLOW.on ? LARGE.k : 1, top = FLOW.on ? 0 : 54, bottom = FLOW.on ? FLOW.room / k : 492, gone = (st.time * 30 / k) % high;          // in large letters it rolls as fast on the screen
  X.save(); X.beginPath(); X.rect(0, top, W, bottom - top); X.clip();
  for (const row of rows) { let y = top + 90 + row.y - gone; if (y < top - 40) y += high; if (y < bottom + 40) small(row.text, FLOW.on ? LARGE.wide / 2 : W / 2, y, row.px, row.color, 'center'); }
  X.restore(); backButton();
}

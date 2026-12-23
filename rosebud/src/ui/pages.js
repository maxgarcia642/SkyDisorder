// SkyDisorder — Settings, records and credits.

const TOGGLES = [
  ['music', 'MUSIC', 'The Quillhaven Court Minstrel, hummed live'],
  ['sfx', 'SOUNDS', 'Clubs, crowds and paperwork'],
  ['steady', 'STEADY SWING', 'One press sets the power, the ball flies straight'],
  ['calm', 'CALM MOTION', 'No shaking, no fly-over, fewer particles'],
];
function drawSettings() {
  sheet('SETTINGS', COL.cyan, 100, 22, W - 200);
  TOGGLES.forEach(([key, name, what], i) => {
    const y = 76 + i * 48, on = !!st.settings[key]; small(name, 126, y + 10, 24, '#fff'); small(what, 126, y + 30, 19, COL.mute);
    UI.button(544, y + 2, 80, 34, on ? 'ON' : 'OFF', () => { st.settings[key] = !on; saveMeta(); playClick(); }, { on, color: on ? COL.grn : COL.mute, px: 24, key: String(i + 1) });
  });
  small('THY CADDY', 126, 284, 24, COL.gold); small('talks while the ball is in the air', 624, 284, 19, COL.mute, 'right');
  CADDIES.forEach((c, i) => UI.button(126 + (i % 3) * 169, 302 + Math.floor(i / 3) * 42, 160, 34, c.name, () => { st.caddy = c; playClick(); saveRun(); }, { on: st.caddy.name === c.name, color: COL.gold, px: 21 }));
  smallWrap(`"${getCurrentCaddyTip()}"`, W / 2, 412, 21, 480, '#d6c79a', 'center', 2); backButton(undefined, 'DONE');
}

const RANK_COLORS = ['#ffd54a', '#d6dde8', '#e0a070'];
function drawLeaderboard() {
  page('LEADERBOARD', COL.gold); if (!st.leaderboard.length) { small('No runs yet.', W / 2, 260, 30, COL.pale, 'center'); small('Go and collapse a startup beautifully.', W / 2, 292, 22, COL.mute, 'center'); backButton(); return; }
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
    for (const text of wrapLines(line, Math.floor(630 / (px * readWide)))) { rows.push({ text, y, px, color: i === 0 ? COL.gold : head ? COL.cyan : COL.pale }); y += px; }
    y += line ? 7 : 22;
  });
  return { rows, high: y + 130 };
}
function drawCredits() {
  page('CREDITS', COL.gold); const { rows, high } = creditRoll(), top = 54, bottom = 492, gone = (st.time * 30) % high;
  X.save(); X.beginPath(); X.rect(0, top, W, bottom - top); X.clip();
  for (const row of rows) { let y = top + 90 + row.y - gone; if (y < top - 40) y += high; if (y < bottom + 40) small(row.text, W / 2, y, row.px, row.color, 'center'); }
  X.restore(); backButton();
}

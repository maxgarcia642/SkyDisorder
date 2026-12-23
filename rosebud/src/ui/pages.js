// SkyDisorder — Settings, records and credits.

function drawSettings() {
  rect(0, 0, W, H, 'rgba(0,0,0,0.94)');
  panel(120, 52, W - 240, H - 104, '⚙️ SETTINGS');
  txt('Audio', W / 2, 112, 9, COL.yel, false);
  drawButton(W / 2 - 130, 128, 120, 30, `MUSIC ${st.settings.music ? 'ON' : 'OFF'}`, st.settings.music, st.settings.music ? COL.grn : COL.red);
  drawButton(W / 2 + 10, 128, 120, 30, `SFX ${st.settings.sfx ? 'ON' : 'OFF'}`, st.settings.sfx, st.settings.sfx ? COL.grn : COL.red);
  txt('Music: "The Quillhaven Court Minstrel" — procedurally hummed, no downloads.', W / 2, 172, 4.5, '#8ea2b8', false); // UI-POLISH
  // USER-PLAYTEST-FIX — the caddy section now explains what it actually does
  txt('Thy Caddy', W / 2, 200, 8, COL.cyan, false);
  txt('The voice that critiques every swing from the HUD ticker. Pick thy heckler.', W / 2, 216, 4.5, '#a8b4c0', false);
  for (let i = 0; i < CADDIES.length; i++) {
    const x = 144 + (i % 2) * 230;
    const y = 236 + Math.floor(i / 2) * 44;
    drawButton(x, y, 210, 28, `${CADDIES[i].icon} ${CADDIES[i].name}`, st.caddy.name === CADDIES[i].name, COL.gold);
  }
  const sampleTip = st.caddy?.tips?.[Math.floor(st.time / 5) % (st.caddy?.tips?.length || 1)] || '';
  wrapLines(`${st.caddy.icon} "${sampleTip}"`, 62).slice(0, 2).forEach((line, i) => txt(line, W / 2, 388 + i * 13, 4.5, '#c8b57a', false)); // UI-POLISH — live sample
  drawButton(W / 2 - 70, H - 72, 140, 28, '← BACK', true, '#888');
}

function drawLeaderboard() {
  rect(0, 0, W, H, 'rgba(0,0,0,0.94)');
  panel(40, 22, W - 80, H - 44, '🏆 LEADERBOARD');
  if (!st.leaderboard.length) {
    txt('No scores yet. Go collapse a startup beautifully.', W / 2, H / 2, 7, '#748091', false);
  } else {
    rect(64, 72, W - 128, 26, 'rgba(58,24,64,0.65)', 4);
    txt('RANK', 102, 84, 5, COL.cyan, false);
    txt('ROUND', 218, 84, 5, COL.cyan, false);
    txt('SCORE', 338, 84, 5, COL.cyan, false);
    txt('CASH', 452, 84, 5, COL.cyan, false);
    txt('QTR', 560, 84, 5, COL.cyan, false);
    txt('REP/HYPE', 648, 84, 5, COL.cyan, false);
    for (let i = 0; i < Math.min(10, st.leaderboard.length); i++) {
      const e = st.leaderboard[i];
      const y = 108 + i * 34;
      rect(64, y, W - 128, 28, i % 2 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.25)', 4);
      txt(i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`, 102, y + 14, 7, COL.gold, false);
      txt(e.funding, 218, y + 14, 5, COL.yel, false);
      txt(`${e.score.toLocaleString()}`, 338, y + 14, 6, COL.grn, false);
      txt(`$${Math.floor(e.money).toLocaleString()}`, 452, y + 14, 5, COL.cyan, false);
      txt(`Q${e.quarter || 1}`, 560, y + 14, 5, COL.gold, false);
      txt(`${Math.round(e.reputation || 0)}/${Math.round(e.hype || 0)}`, 648, y + 14, 5, COL.pink, false);
    }
  }
  drawButton(W / 2 - 70, H - 44, 140, 28, '← BACK', true, '#888');
}

function drawCredits() {
  rect(0, 0, W, H, 'rgba(0,0,0,0.96)');
  panel(70, 18, W - 140, H - 36, '📜 CREDITS');
  const lines = [
    'SKYDISORDER v5.1',
    'NWA FORCED REINVENTION',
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
    'Go gently. Keep thy humor. Leave room in the margins for one another.'
  ];
  // USER-PLAYTEST-FIX — long credit lines are word-wrapped to fit the panel, and
  // the crawl is a seamless repeating loop instead of a jump-cut "lazy refresh".
  const wrapped = [];
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i]) { wrapped.push({ text: '', head: false }); continue; }
    const head = i === 0 || i === 1 || lines[i] === lines[i].toUpperCase();
    const pieces = wrapLines(lines[i], head ? 40 : 62);
    pieces.forEach(piece => wrapped.push({ text: piece, head, first: i === 0, second: i === 1 }));
  }
  const lineStep = 24;
  const totalH = wrapped.length * lineStep + 120; // content + breathing gap before it loops
  const scroll = (st.time * 26) % totalH;
  X.save();
  X.beginPath();
  X.rect(90, 50, W - 180, H - 108);
  X.clip();
  for (let i = 0; i < wrapped.length; i++) {
    // Wrap-around: each line also renders one full cycle later, so the top of the
    // list crawls in below the bottom with no visible reset.
    let y = H - 60 - scroll + i * lineStep;
    if (y < 40) y += totalH;
    if (y > 56 && y < H - 54) {
      const ln = wrapped[i];
      txt(ln.text, W / 2, y, ln.first ? 9 : ln.head ? 7 : 5.5, ln.first ? COL.gold : ln.second ? COL.cyan : ln.head ? COL.gold : '#d0d7e1', false);
    }
  }
  X.restore();
  drawButton(W / 2 - 70, H - 44, 140, 28, '← BACK', true, '#888');
}

function clickSettings(mx, my) {
  // USER-PLAYTEST-FIX — hitboxes track the reflowed settings layout
  if (mx > W / 2 - 130 && mx < W / 2 - 10 && my > 128 && my < 158) { st.settings.music = !st.settings.music; saveMeta(); playClick(); return; }
  if (mx > W / 2 + 10 && mx < W / 2 + 130 && my > 128 && my < 158) { st.settings.sfx = !st.settings.sfx; saveMeta(); playClick(); return; }
  for (let i = 0; i < CADDIES.length; i++) {
    const x = 144 + (i % 2) * 230;
    const y = 236 + Math.floor(i / 2) * 44;
    if (mx > x && mx < x + 210 && my > y && my < y + 28) {
      st.caddy = CADDIES[i];
      playClick();
      saveRun();
      return;
    }
  }
  if (mx > W / 2 - 70 && mx < W / 2 + 70 && my > H - 72 && my < H - 44) transitionTo('menu');
}

function clickBackSimple(mx, my) {
  if (mx > W / 2 - 70 && mx < W / 2 + 70 && my > H - 44 && my < H - 16) transitionTo('menu');
}

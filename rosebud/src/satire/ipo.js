// SkyDisorder — The finale: the shareholder roll call and the epilogue.

/** What each of the eleven says on the day the bell is rung. */
const IPO_JUDGMENTS = {
  Vastcart: {
    patron: "Your volume was legendary. Quillhaven has already named a wing of the Home Office after your runway.",
    neutral: "We'll stock your tokens, but only on the bottom shelf. Consistency is your only saving grace.",
    feud: "The chargebacks are coming. We've already moved your inventory into a furnace."
  },
  Forgeharvest: {
    patron: "The yield was sublime. Every chicken nugget in Quillhaven now bears your digital signature.",
    neutral: "Throughput was acceptable. You didn't break the supply chain, and for that, we thank you.",
    feud: "Your inefficiency was an insult to the Noble Order. Expect a logjam at every exit."
  },
  MechanicalCrow: {
    patron: "The surveillance was perfect. Lord Buzzwick has thousands of hours of your backswing. It is beautiful.",
    neutral: "The data was adequate. The crows are mostly satisfied with your heart rate telemetry.",
    feud: "We've recorded every violation. Your reputation is a digital wreckage. Watch your head."
  },
  CoastalShadow: {
    patron: "The Contrarian Baron is weeping. He has never seen such a magnificent failure package. You are a genius.",
    neutral: "You were somewhat consensus-driven, but your liquidity remained interesting. Acceptable.",
    feud: "Consensus thinking. Mediocrity. You are dead to the Baron. Liquidation is pending."
  },
  FarmableFractions: {
    patron: "The dirt is yours! Every fractional shovelful has been successfully minted. Tillage is proud.",
    neutral: "Your agricultural engagement was sufficient. The soil remains tokenized and mostly stable.",
    feud: "Urbanite arrogance. You've poisoned the FarmChain. The Solemn Order will never forget."
  },
  PredictiveCompliance: {
    patron: "The ledger is clean. Magistrate Ledger has archived your performance as 'The Perfect Algorithm.'",
    neutral: "Your process adherence was within acceptable parameters. No emergency audits... for now.",
    feud: "Dress code violations. Regulatory anarchy. The Ministry is coming for your exit package."
  },
  AlgorithmicApprovals: {
    patron: "High denial rates, high margins. The Apothecary's AI has pre-approved your retirement.",
    neutral: "Your diagnostic ambiguity was helpful. We've algorithmically approved your survival.",
    feud: "Excessive empathy. The system has denied your IPO on the grounds of pre-existing ethics."
  },
  CursorSpectacles: {
    patron: "HYPE UNLIMITED! You are the rocket ship, the moon, and the entire galaxy of disruptors.",
    neutral: "The vibes were good. You networked adequately. Your thought leadership was directionally correct.",
    feud: "Legacy tech. No rocket emojis. You've been unfollowed by the entire Confraternity."
  },
  MigratoryFounders: {
    patron: "Infinite potential achieved. You have transcended location and taxes. The lodges await.",
    neutral: "You kept the runway long enough. The Devotional acknowledges your strategic ambiguity.",
    feud: "Too tangible. You actually shipped things. The mystique is gone. You're just a worker now."
  },
  NativeHollows: {
    patron: "Goodwife Henrietta has poured the finest tea. You are a local hero, a true neighbor.",
    neutral: "You didn't pave the tea room. That's more than we expected from a corporate entity.",
    feud: "Corporate vulture. You've sold out the Hollows. Henrietta's petunias will never forgive you."
  },
  CommitteeUnnecessarySynergy: {
    patron: "The Great Spoon of Quillhaven is yours! A masterpiece of fiscal tragedy and structural poetry.",
    neutral: "Acceptable synergy. The Committee awards you a commemorative lead-plated napkin.",
    feud: "You made a profit. You were efficient. You've destroyed the art of the elaborate loss."
  }
};

function triggerIPO() {
  st.ipoIndex = 0;
  st.ipoFactions = Object.keys(FACTIONS);
  st.ipoComplete = false;
  st.screen = 'ipo';
  playSuccess();
}

/** The word the market has for it. */
function ipoRank() {
  const all = Object.values(st.ledger), patrons = all.filter(v => v >= 60).length, feuds = all.filter(v => v <= COLLAPSE_THRESHOLD).length;
  if (patrons >= 8) return ['UNICORN ASCENDANT', COL.gold]; if (patrons >= 5) return ['STRATEGIC ACQUISITION', COL.cyan]; if (feuds < 3) return ['LIFESTYLE BUSINESS', COL.grn];
  return feuds >= 6 ? ['CRIMINAL INVESTIGATION', COL.ora] : ['FAILED EXIT', COL.red];
}
function drawIPO() {
  const { ipoIndex: at, ipoFactions: all } = st;
  if (at < all.length) {
    const key = all[at], f = FACTIONS[key], v = st.ledger[key] || 0, grade = v >= 60 ? 'patron' : v <= COLLAPSE_THRESHOLD ? 'feud' : 'neutral', tint = { patron: COL.gold, neutral: COL.pale, feud: COL.red }[grade], next = (to) => () => { st.ipoIndex = to; playClick(); };
    const nth = `${at + 1} of ${all.length}`, stand = `${signed(v)}: ${{ patron: 'a patron', neutral: 'undecided', feud: 'a blood feud' }[grade]}`, judgment = `"${IPO_JUDGMENTS[key][grade]}"`; sheet('SHAREHOLDER ROLL CALL', COL.gold, 95, 50, W - 190);
    if (FLOW.on) { UI.beside(getPortrait(key), tint, [[nth, 19, COL.mute], [f.name, 27, COL.yel], [stand, 22, tint]], 112); UI.take(6); UI.text(judgment, 0, 0, 25, 0, '#fff'); }
    else { small(nth, W - 112, 76, 19, COL.mute, 'right'); GolfHud.face(getPortrait(key), W / 2 - 62, 104, 124, tint); small(f.name, W / 2, 252, Math.min(27, 520 / (f.name.length * readWide)), COL.yel, 'center'); small(stand, W / 2, 280, 22, tint, 'center'); smallWrap(judgment, W / 2, 322, 25, 490, '#fff', 'center', 5); }
    UI.foot(W / 2 - 100, 440, 200, 42, at + 1 < all.length ? 'NEXT' : 'RING THE BELL', next(at + 1), { on: true, px: 26, key: ' |Enter' }); UI.hot('Escape', next(all.length)); return;
  }
  const [rank, tint] = ipoRank(), worth = dollars((st.wealth + st.money) * 1.5); sheet('THE BELL HAS RUNG', tint, 45, 18, W - 90); UI.line('final valuation', W / 2, 74, 19, COL.mute, 'center');
  if (FLOW.on) txt(worth, LARGE.wide / 2, UI.take(30) + 15, Math.min(25, LARGE.wide / worth.length), tint); else txt(worth, W / 2, 100, 25, tint); UI.line(rank, W / 2, 132, 28, '#fff', 'center');
  if (!FLOW.on) plate(62, 154, 306, 316, COL.line); UI.line('WHO THINKS WHAT OF THEE', 215, 172, 19, COL.gold, 'center'); if (FLOW.on) drawStandings(st.ledger, 0, UI.take(11 * 25, 12) + 12, LARGE.wide, 25); else drawStandings(st.ledger, 76, 196, 278, 25);
  if (!FLOW.on) plate(382, 154, 306, 316, COL.line); UI.line('THE FIRM IN NUMBERS', 535, 172, 19, COL.gold, 'center');
  [['Holes played', st.totalHolesCleared], ['Strokes', st.totalStrokes], ['Against par', GolfHud.toPar(st.toPar || 0)], ['Strokes a hole', (st.totalStrokes / Math.max(1, st.totalHolesCleared)).toFixed(2)], ['Money earned', dollars(st.totalMoneyEarned)], ['Money left', dollars(st.money)], ['Still thine', `${Math.round(st.equity)}%`], ['Score', commas(st.score)], ['Quarters', st.quarter], ['Spoons', st.spoonState.count]]
    .forEach(([label, value], i) => { if (FLOW.on) { UI.pair(label, value); return; } small(label, 396, 198 + i * 27, 21, COL.pale); small(String(value), 674, 198 + i * 27, 21, '#fff', 'right'); });
  UI.foot(W / 2 - 110, 490, 220, 38, 'THE EPILOGUE', closeIPO, { on: true, px: 25, key: ' |Enter|Escape', color: tint });
}

/** The run is won and over: file it, then tell how it went. */
function closeIPO() {
  st.ipoComplete = true; fileFootnotes(); st.gameOverCeremony = computeCeremony(); st.ceremonyPhase = 0;
  fileScore(); st.runActive = false; saveMeta(); clearRun(); Golf.leave(); st.golf = null;
  st.screen = SCREEN.EPILOGUE; playSuccess();
}

function drawProjectEpilogue() {
  const c = st.gameOverCeremony; if (!c) { st.screen = 'menu'; return; } const { headline, stats, milestones } = c.epilogue, most = milestones.length > 9 ? 8 : 9, none = ['No formal milestones were ratified.', 'Even so, the paperwork remains substantial.'], end = 'Quillhaven has reached a verdict about thee.';
  const hear = () => { UI.foot(W / 2 - 100, 496, 200, 40, 'HEAR IT', () => { st.ceremonyPhase = 2; st.screen = 'gameover'; playSuccess(); }, { on: true, px: 26, key: ' |Enter' }); UI.hot('Escape', leaveCeremony); };
  page('PROJECT EPILOGUE', COL.gold); UI.text(headline, W / 2, 62, 23, 660, '#e6d6a6', 'center', 2);
  if (FLOW.on) {
    UI.line('THE RUN IN NUMBERS', 0, 0, 21, COL.cyan, 'center'); for (const row of stats) UI.pair(row.label, row.value); UI.take(4); UI.line('MILESTONES', 0, 0, 21, COL.gold, 'center');
    for (const m of milestones) { UI.text(m.label, 0, 0, 21, 0, COL.yel); UI.text(m.desc, 0, 0, 19, 0, COL.pale); } if (!milestones.length) none.forEach(t => UI.text(t, 0, 0, 20, 0, COL.pale, 'center')); UI.text(end, 0, 0, 20, 0, COL.mute, 'center'); hear(); return;
  }
  plate(34, 90, 300, 372, COL.cyan); small('THE RUN IN NUMBERS', 184, 110, 21, COL.cyan, 'center'); stats.forEach((row, i) => { small(row.label, 48, 138 + i * 27, 20, COL.pale); small(row.value, 320, 138 + i * 27, 21, '#fff', 'right'); });
  plate(344, 90, 372, 372, COL.gold); small('MILESTONES', 530, 110, 21, COL.gold, 'center'); milestones.slice(0, most).forEach((m, i) => { small(m.label, 358, 136 + i * 36, 20, COL.yel); small(m.desc, 358, 152 + i * 36, Math.min(17, 346 / (m.desc.length * readWide)), COL.pale); });
  if (milestones.length > most) small(`and ${milestones.length - most} more in the municipal appendix`, 530, 442, 18, COL.mute, 'center'); if (!milestones.length) { small(none[0], 530, 250, 20, COL.pale, 'center'); small(none[1], 530, 274, 18, COL.mute, 'center'); }
  small(end, W / 2, 480, 20, COL.mute, 'center'); hear();
}


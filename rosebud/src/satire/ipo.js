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
    sheet('SHAREHOLDER ROLL CALL', COL.gold, 95, 50, W - 190); small(`${at + 1} of ${all.length}`, W - 112, 76, 19, COL.mute, 'right'); GolfHud.face(getPortrait(key), W / 2 - 62, 104, 124, tint);
    small(f.name, W / 2, 252, Math.min(27, 520 / (f.name.length * readWide)), COL.yel, 'center'); small(`${signed(v)}: ${{ patron: 'a patron', neutral: 'undecided', feud: 'a blood feud' }[grade]}`, W / 2, 280, 22, tint, 'center'); smallWrap(`"${IPO_JUDGMENTS[key][grade]}"`, W / 2, 322, 25, 490, '#fff', 'center', 5);
    UI.button(W / 2 - 100, 440, 200, 42, at + 1 < all.length ? 'NEXT' : 'RING THE BELL', next(at + 1), { on: true, px: 26, key: ' |Enter' }); UI.hot('Escape', next(all.length)); return;
  }
  const [rank, tint] = ipoRank(); sheet('THE BELL HAS RUNG', tint, 45, 18, W - 90); small('final valuation', W / 2, 74, 19, COL.mute, 'center'); txt(dollars((st.wealth + st.money) * 1.5), W / 2, 100, 25, tint); small(rank, W / 2, 132, 28, '#fff', 'center');
  plate(62, 154, 306, 316, COL.line); small('WHO THINKS WHAT OF THEE', 215, 172, 19, COL.gold, 'center'); drawStandings(st.ledger, 76, 196, 278, 25);
  plate(382, 154, 306, 316, COL.line); small('THE FIRM IN NUMBERS', 535, 172, 19, COL.gold, 'center');
  [['Holes played', st.totalHolesCleared], ['Strokes', st.totalStrokes], ['Against par', GolfHud.toPar(st.toPar || 0)], ['Strokes a hole', (st.totalStrokes / Math.max(1, st.totalHolesCleared)).toFixed(2)], ['Money earned', dollars(st.totalMoneyEarned)], ['Money left', dollars(st.money)], ['Still thine', `${Math.round(st.equity)}%`], ['Score', commas(st.score)], ['Quarters', st.quarter], ['Spoons', st.spoonState.count]]
    .forEach(([label, value], i) => { small(label, 396, 198 + i * 27, 21, COL.pale); small(String(value), 674, 198 + i * 27, 21, '#fff', 'right'); });
  UI.button(W / 2 - 110, 490, 220, 38, 'THE EPILOGUE', closeIPO, { on: true, px: 25, key: ' |Enter|Escape', color: tint });
}

/** The run is won and over: file it, then tell how it went. */
function closeIPO() {
  st.ipoComplete = true; fileFootnotes(); st.gameOverCeremony = computeCeremony(); st.ceremonyPhase = 0;
  fileScore(); st.runActive = false; saveMeta(); clearRun(); Golf.leave(); st.golf = null;
  st.screen = SCREEN.EPILOGUE; playSuccess();
}

function drawProjectEpilogue() {
  const c = st.gameOverCeremony; if (!c) { st.screen = 'menu'; return; } const { headline, stats, milestones } = c.epilogue, most = milestones.length > 9 ? 8 : 9;
  page('PROJECT EPILOGUE', COL.gold); smallWrap(headline, W / 2, 62, 23, 660, '#e6d6a6', 'center', 2);
  plate(34, 90, 300, 372, COL.cyan); small('THE RUN IN NUMBERS', 184, 110, 21, COL.cyan, 'center'); stats.forEach((row, i) => { small(row.label, 48, 138 + i * 27, 20, COL.pale); small(row.value, 320, 138 + i * 27, 21, '#fff', 'right'); });
  plate(344, 90, 372, 372, COL.gold); small('MILESTONES', 530, 110, 21, COL.gold, 'center'); milestones.slice(0, most).forEach((m, i) => { small(m.label, 358, 136 + i * 36, 20, COL.yel); small(m.desc, 358, 152 + i * 36, Math.min(17, 346 / (m.desc.length * readWide)), COL.pale); });
  if (milestones.length > most) small(`and ${milestones.length - most} more in the municipal appendix`, 530, 442, 18, COL.mute, 'center'); if (!milestones.length) { small('No formal milestones were ratified.', 530, 250, 20, COL.pale, 'center'); small('Even so, the paperwork remains substantial.', 530, 274, 18, COL.mute, 'center'); }
  small('Quillhaven has reached a verdict about thee.', W / 2, 480, 20, COL.mute, 'center'); UI.button(W / 2 - 100, 496, 200, 40, 'HEAR IT', () => { st.ceremonyPhase = 2; st.screen = 'gameover'; playSuccess(); }, { on: true, px: 26, key: ' |Enter' }); UI.hot('Escape', leaveCeremony);
}


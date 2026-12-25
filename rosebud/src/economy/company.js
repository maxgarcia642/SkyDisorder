// SkyDisorder — The company: money, stats, quarters, events, the start and the end of a run.

// CS-10 PERF: non-allocating blood-feud test. The playing-screen background
// draws every frame and previously called Object.values(st.ledger).some(...),
// which allocates a fresh array 60x/sec. This iterates the object in place with
// no allocation. Same result.
function hasBloodFeud() {
  const ledger = st.ledger;
  for (const k in ledger) {
    if (ledger[k] <= COLLAPSE_THRESHOLD) return true;
  }
  return false;
}

function getCurrentSponsor() {
  return st.sponsors[(st.totalHolesCleared || 0) % st.sponsors.length] || DEFAULT_SPONSORS[0];
}

function getCurrentCaddyTip() {
  const tips = st.caddy.tips;
  return tips[Math.floor(st.time / 4) % tips.length];
}

function logStory(text) {
  st.storyLog.unshift(text);
  st.storyLog = st.storyLog.slice(0, 18);
}

/** What the next world still asks for: 'reputation', 'hype', 'compliance'. */
function missingStats() {
  const need = WORLD_REQUIREMENTS[st.currentWorld + 1], as = { reputation: 'rep', hype: 'hype', compliance: 'compliance' };
  return need ? Object.keys(as).filter(key => st[key] < need[as[key]]) : [];
}
const helpsWith = (card, missing) => missing.some(key => (card.effect[key] || 0) > 0);
/** Three strategies out of six. When something is missing for the next world, at least one of them helps with it. */
function refreshStrategyOffers() {
  const deck = STRATEGY_CARDS.slice(); for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  const offers = deck.slice(0, 3), missing = missingStats();
  if (missing.length && !offers.some(c => helpsWith(c, missing))) offers[2] = deck.find(c => helpsWith(c, missing));
  st.strategyOffers = offers.map(card => ({ ...card }));
}
/** Whoever stands before a closed door gets an offer that opens it a little. */
function offerHelp() { const missing = missingStats(); if (missing.length && !st.strategyOffers.some(c => helpsWith(c, missing))) refreshStrategyOffers(); }

function applyStatChange(key, value) {
  if (!value) return;
  if (key === 'money') st.money += value;
  else if (key === 'burnRate') st.burnRate = Math.max(120, st.burnRate + value);
  else if (key === 'reputation') st.reputation = clamp(st.reputation + value, 0, 100);
  else if (key === 'hype') st.hype = clamp(st.hype + value, 0, 100);
  else if (key === 'compliance') st.compliance = clamp(st.compliance + value, 0, 100);
  else if (key === 'auditRisk') st.auditRisk = clamp(st.auditRisk + value, 0, 100);
  else if (key === 'morale') adjustTeamMorale(value);
}

/** One strategy a hole: it works at once and for three holes more. */
function applyStrategyOffer(index) {
  const card = st.strategyOffers[index]; if (!card) return;
  if (st.strategyAt === st.totalHolesCleared) { playFail(); return; }
  st.strategyAt = st.totalHolesCleared; const words = inWords(card);
  for (const key in card.effect) applyStatChange(key, card.effect[key]);
  st.activeInitiatives = [{ id: card.id, title: card.title, duration: 3, effect: { ...card.effect } }, ...st.activeInitiatives].slice(0, 4);
  logStory(card.desc); sayLine(`${card.title}: ${words}`, COL.gold);
  playSuccess(); refreshStrategyOffers(); saveRun();
}

/** Some things pay once a hole. → true the first time, false until the next hole is finished */
function firstThisHole(key) {
  if (!st.runActive || st.oncePerHole[key] === st.totalHolesCleared) return false;
  st.oncePerHole[key] = st.totalHolesCleared;
  return true;
}

function processInitiativesAfterHole() {
  const remaining = [];
  for (const init of st.activeInitiatives) {
    if (init.id === 'ai_pivot') st.hype = clamp(st.hype + 2, 0, 100);
    if (init.id === 'cost_cut') st.burnRate = Math.max(120, st.burnRate - 8);
    if (init.id === 'community_push') st.reputation = clamp(st.reputation + 1, 0, 100);
    if (init.id === 'enterprise_sprint') st.money += 120;
    if (init.id === 'legal_cleanup') st.auditRisk = clamp(st.auditRisk - 2, 0, 100);
    init.duration -= 1;
    if (init.duration > 0) remaining.push(init);
  }
  st.activeInitiatives = remaining;
}

function updateQuarterProgress() {
  st.quarterProgress += 1;
  if (st.quarterProgress < st.quarterGoal) return;
  st.quarter += 1;
  st.quarterProgress = 0;
  st.quarterGoal = clamp(3 + Math.floor((st.quarter - 1) / 2), 3, 6);
  st.hype = clamp(st.hype - 8, 0, 100);
  st.compliance = clamp(st.compliance - 3, 0, 100);
  st.auditRisk = clamp(st.auditRisk + 6, 0, 100);
  st.runway += 1;

  let debtLine = null;
  if (st.ventureDebt?.active) {
    const interestDue = Math.max(25, Math.round(st.ventureDebt.principal * st.ventureDebt.rate));
    st.money -= interestDue;
    st.runway = Math.max(0, st.runway - 1);
    debtLine = `The lender collected $${interestDue} in quarterly interest and described it as a vote of confidence. Nobody else used that phrase.`;
    sayLine(`Quarterly interest: ${dollars(-interestDue)}`, COL.red);
    adjustStanding('CoastalShadow', 4);
    adjustStanding('NativeHollows', -2);

    if (st.ventureDebt.dueQuarter !== null && st.quarter >= st.ventureDebt.dueQuarter) {
      const principalDue = st.ventureDebt.principal;
      st.money -= principalDue;
      sayLine(`The venture note is due: ${dollars(-principalDue)}`, COL.red);
      debtLine = `${debtLine ? debtLine + ' ' : ''}The full note matured this quarter, so $${principalDue} of principal was vacuumed out of the treasury before anyone could say 'strategic flexibility.'`;
      adjustStanding('CoastalShadow', 6);
      adjustStanding('PredictiveCompliance', 3);
      adjustStanding('CommitteeUnnecessarySynergy', 2);
      st.ventureDebt = { active: false, principal: 0, rate: 0, originationQuarter: null, dueQuarter: null };
    }
  }

  if (!st.ventureDebt?.active && st.money < 2200 && st.quarter >= 2) {
    st.everTookDebt = true;
    const principal = 1400 + Math.floor(st.quarter * 250);
    const rate = clamp(0.12 + st.auditRisk / 400, 0.12, 0.32);
    st.money += principal;
    st.ventureDebt = {
      active: true,
      principal,
      rate,
      originationQuarter: st.quarter,
      dueQuarter: st.quarter + 2
    };
    debtLine = debtLine
      ? `${debtLine} To preserve the illusion of momentum, a fresh venture note of $${principal} arrived at ${(rate * 100).toFixed(0)}% quarterly interest, due in Q${st.ventureDebt.dueQuarter}.`
      : `A venture note of $${principal} arrived at ${(rate * 100).toFixed(0)}% quarterly interest, due in Q${st.ventureDebt.dueQuarter}. The term sheet smelled faintly of cologne, bridge financing, and conditional affection.`;
    sayLine(`Venture debt arrives: +${dollars(principal)}`, COL.gold);
    adjustStanding('CoastalShadow', 8);
    adjustStanding('NativeHollows', -4);
  }

  st.currentReviewDebtLine = debtLine;

  refreshStrategyOffers();
  const line = DIALOGUE.quarters[(st.quarter - 1) % DIALOGUE.quarters.length];
  logStory(line);
  sayLine(`Quarter ${st.quarter}. ${line}`, COL.gold);
  if (debtLine) logStory(debtLine);
  // CS-5 Hook 5 — new quarter: committee convenes; ministry watches the numbers
  adjustStanding('CommitteeUnnecessarySynergy', 3); // Committee loves a new quarter
  adjustStanding('PredictiveCompliance', 2);        // ministry updates its models
  // Each quarter Vastcart expects more — penalise if compliance is slipping
  if (st.compliance < 45) adjustStanding('Vastcart', -3);
}

function evaluateMilestones() {
  for (const milestone of MILESTONE_DEFS) {
    if (st.milestones[milestone.id]) continue;
    if (!milestone.check(st)) continue;
    st.milestones[milestone.id] = true;
    if (milestone.reward.score) st.score += milestone.reward.score;
    if (milestone.reward.money) st.money += milestone.reward.money;
    sayLine(`${milestone.label}: ${milestone.text}`, COL.gold);
    logStory(milestone.text);
  }
}

function maybeAuditEvent() {
  const triggerChance = clamp((st.auditRisk - 38) / 120, 0, 0.45);
  if (Math.random() > triggerChance) return;
  const line = DIALOGUE.audit[Math.floor(Math.random() * DIALOGUE.audit.length)];
  const fine = Math.round((350 + Math.random() * 550) * purseScale() / 10) * 10;
  st.money -= fine;
  st.compliance = clamp(st.compliance - 6, 0, 100);
  st.reputation = clamp(st.reputation - 4, 0, 100);
  st.auditRisk = clamp(st.auditRisk - 10, 0, 100);
  logStory(`[Audit] ${line}`);
  sayLine(`Audit: ${dollars(-fine)}. ${line}`, COL.red);
  // CS-5 Hook 4 — audit fires: ministry satisfied; apothecary notes vulnerability
  adjustStanding('PredictiveCompliance', 5);   // Magistrate Ledger pleased
  adjustStanding('AlgorithmicApprovals', 3);   // algorithm notes the infraction
  adjustStanding('NativeHollows', 2);          // locals appreciate accountability
  adjustStanding('Vastcart', -4);              // home office is embarrassed
}

/** Found the company. quiet: without walking to the first tee, for the pages that need one. */
function startNewRun(worldId = 1, quiet = false) {
  const { screen, time, lastTime, mouseX, mouseY } = st;
  Object.assign(st, getFreshState(), { screen, time, lastTime, mouseX, mouseY });
  _variantAnnouncedOnce = false;
  applyMetaToState(); clearLines(); Golf.leave();
  st.runActive = true; st.currentWorld = clamp(worldId, 1, WORLDS.length);
  if (!st.worldsUnlocked.includes(st.currentWorld)) st.worldsUnlocked.push(st.currentWorld);
  initTeam(); refreshStrategyOffers(); logStory(pickRandom(DIALOGUE.initiatives));
  if (!quiet) { playSuccess(); Golf.tee(); }
  saveRun();
}

/** A round once raised stays raised, and its first cheque buys time. */
function updateFunding() {
  let tier = 0; FUNDING_THRESHOLDS.forEach((need, i) => { if (st.money >= need) tier = i; });
  const before = st.funding; st.funding = clamp(Math.max(before, tier), 0, FUNDING_ROUNDS.length - 1);
  if (st.funding === before) return;
  const more = ROUND_RUNWAY * (st.funding - before); st.runway += more;
  sayLine(`${FUNDING_ROUNDS[st.funding]} round closed: runway +${more} holes`, COL.gold); playSuccess();
}

function computeCrisisDebuff() {
  const result = { meterSpeedPenalty: 0, powerMultiplier: 1.0, anglePenalty: 0, burnPenalty: 0 };
  if (!st.ledger) return result;

  for (const key in st.ledger) {
    const val = st.ledger[key];
    if (val > COLLAPSE_THRESHOLD) continue; // not in Blood Feud
    switch (key) {
      case 'Vastcart':
        result.meterSpeedPenalty += 35; // Increased from 20
        break;
      case 'Forgeharvest':
        result.powerMultiplier *= 0.75; // Increased penalty from 0.85
        break;
      case 'MechanicalCrow':
        result.anglePenalty += 12; // Increased from 8
        break;
      case 'PredictiveCompliance':
        result.burnPenalty += 250; // Increased significantly from 60
        break;
      case 'AlgorithmicApprovals':
        result.meterSpeedPenalty += 20; // Increased from 10
        break;
      case 'NativeHollows':
        result.anglePenalty += 15; // Increased from 10
        break;
      case 'CommitteeUnnecessarySynergy':
        result.powerMultiplier *= 0.80; // Increased penalty from 0.90
        break;
      default:
        // CoastalShadow, FarmableFractions, CursorSpectacles, MigratoryFounders
        result.meterSpeedPenalty += 10; // Increased from 5
        break;
    }
  }
  return result;
}

function maybeBoardMeeting() {
  if (st.totalHolesCleared > 0 && st.totalHolesCleared % 5 === 0) {
    const impact = Math.random() < 0.5 ? 'burn' : 'equity';
    st.boardImpact = impact;
    const line = pickRandom([...BOARDROOM_LINES_V2, ...DIALOGUE.board.map(text => ({ who: 'The Board', line: text }))]);
    const mood = st.hype > 70
      ? ' They loved the sizzle and feared the books.'
      : st.compliance < 40
        ? ' Legal visibly aged during the presentation.'
        : ' Everyone nodded like they understood the dashboard.';
    st.boardMessage = `${formatBoardroomLine(line)}${mood}`;
    if (impact === 'burn') {
      st.burnRate += 120;
      // CS-5 Hook 3a — burn-rate hike: Vastcart approves of the pressure
      adjustStanding('Vastcart', 2);
      adjustStanding('CommitteeUnnecessarySynergy', 3);
    } else {
      st.equity = Math.max(1, st.equity - 2);
      // CS-5 Hook 3b — equity dilution: Migratory Founders circling; locals unimpressed
      adjustStanding('MigratoryFounders', 4);
      adjustStanding('NativeHollows', -2);
    }
    st.boardOpen = true;
  }
}

function maybeRaiseThreat() {
  for (const c of st.competitors) c.threat = clamp(c.threat + rand(0, 5) + st.hype * 0.02, 0, 100);
}

function maybeEvent() {
  if (Math.random() > 0.22) return;
  // CS-5 Hook 6 — random events now carry faction standing deltas
  const events = [
    { text: 'Viral founder thread',                money:  700, color: COL.grn,  hype:  6,
      standing: { CursorSpectacles: 8, MigratoryFounders: 5, NativeHollows: -3 } },
    { text: 'Server crash during demo day',        money: -450, color: COL.red,  reputation: -4,
      standing: { PredictiveCompliance: -4, Vastcart: -3, CommitteeUnnecessarySynergy: -2 } },
    { text: 'Angel intro at a bike trail café',    money: 1200, color: COL.gold, reputation:  3,
      standing: { MigratoryFounders: 6, CursorSpectacles: 4 } },
    { text: 'Staff reviews leaked',                equity:  -2, color: COL.red,  reputation: -5,
      standing: { NativeHollows: 5, Vastcart: -5, PredictiveCompliance: -3 } },
    { text: 'Launch of the day',                   score:  900, color: COL.cyan, hype:  5,
      standing: { CursorSpectacles: 6, MigratoryFounders: 4 } },
    { text: 'Mandatory synergy summit',            money: -250, color: COL.ora,  compliance: -3, hype: 2,
      standing: { CommitteeUnnecessarySynergy: 8, NativeHollows: -4 } },
    { text: 'Retail pilot whispers',               money:  550, color: COL.gold, reputation:  4,
      standing: { Vastcart: 6, Forgeharvest: 3 } },
    { text: 'Magistrate Ledger files a query',     money: -300, color: COL.ora,  compliance: -4,
      standing: { PredictiveCompliance: 5, AlgorithmicApprovals: 3, Vastcart: -2 } },
    { text: 'Lord Buzzwick spots thee mid-swing',  color: COL.pale,
      standing: { MechanicalCrow: 4, NativeHollows: -3 } },
    { text: 'Goodwife Henrietta writes a letter',  color: COL.cyan, reputation: 3,
      standing: { NativeHollows: 8, MigratoryFounders: -4, CursorSpectacles: -3 } },
  ];
  const ev = pickRandom(events), gains = { money: Math.round((ev.money || 0) * purseScale() / 10) * 10 };
  for (const key of ['score', 'equity', 'reputation', 'hype', 'compliance']) gains[key] = ev[key] || 0;
  if (gains.equity) gains.equity = Math.max(1, st.equity + gains.equity) - st.equity;                 // an event leaves one percent at least
  const words = inWords({ effect: gains, standingMap: ev.standing });
  st.money += gains.money; st.score += gains.score; st.equity += gains.equity;
  for (const key of ['reputation', 'hype', 'compliance']) st[key] = clamp(st[key] + gains[key], 0, 100);
  for (const key in ev.standing) adjustStanding(key, ev.standing[key]);
  logStory(`${ev.text}.`);
  sayLine(`${ev.text}: ${words}`, ev.color);
}

/** Put this run on the board of the best twelve. */
function fileScore() {
  const { score, money, currentWorld: world, totalHolesCleared: holes, toPar, quarter, reputation, hype } = st;
  st.leaderboard.push({ score, money, funding: FUNDING_ROUNDS[st.funding], world, holes, toPar, quarter, reputation, hype, date: Date.now() });
  st.leaderboard = st.leaderboard.sort((a, b) => b.score - a.score).slice(0, 12);
}
function endRun(msg = '') {
  st.runActive = false;
  st.boardMessage = msg; if (msg) keepLine({ text: msg, color: COL.red });          // a visitor between two holes can end a run too: then there was no card that said why

  // Liquidation check
  if (st.ventureDebt?.active && (st.money <= 0 || st.runway <= 0)) {
    const LIQUIDATION_LINES = [
      "Thy assets have been tokenized and sold to a consortium of high-frequency alpacas.",
      "The venture note matured early; thy office furniture is now property of Coastal Shadow.",
      "A debt-for-equity swap was performed. Thou now ownest 0% of thy own silence.",
      "The lender triggered the 'Extreme Prejudice' clause. Please vacate the fairway.",
      "Thy runway didn't just end; it was repossessed for a luxury fulfillment center."
    ];
    st.liquidationSummary = {
      principal: st.ventureDebt.principal,
      interest: Math.round(st.ventureDebt.principal * st.ventureDebt.rate),
      flavor: LIQUIDATION_LINES[Math.floor(Math.random() * LIQUIDATION_LINES.length)]
    };
    st.boardMessage = "LIQUIDATED BY CREDITORS.";
    
    // CS-10: Trigger "Liquidation Burst" high-intensity particle sequence
    addBurst(W / 2, H / 2, COL.gold, 64, 250, false);
    addBurst(W / 2, H / 2, COL.red, 48, 180, false);
    st.shake = 30; // Strong screen shake for liquidation
  }

  fileFootnotes(); clearLines();
  // CS-7: snapshot ceremony BEFORE clearRun() wipes the ledger
  st.gameOverCeremony = computeCeremony();
  st.ceremonyPhase = 0;

  fileScore();
  logStory(`Run ended in Q${st.quarter} with REP ${Math.round(st.reputation)} and HYPE ${Math.round(st.hype)}.`);
  saveMeta();
  clearRun();

  st.screen = 'gameover'; // set after clearRun so transition doesn't flicker
  Golf.leave(); st.golf = null;
  playFail();
}


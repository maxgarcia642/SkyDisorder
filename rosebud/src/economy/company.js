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

// Fix #5 — refreshStrategyOffers dedup
function refreshStrategyOffers() {
  const seen = new Set();
  st.strategyOffers = STRATEGY_CARDS
    .slice()
    .sort(() => Math.random() - 0.5)
    .filter(c => { if (seen.has(c.id)) return false; seen.add(c.id); return true; })
    .slice(0, 3)
    .map(card => ({ ...card }));
}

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

function applyStrategyOffer(index) {
  const card = st.strategyOffers[index];
  if (!card) return;
  Object.entries(card.effect).forEach(([key, value]) => applyStatChange(key, value));
  st.activeInitiatives.unshift({ id: card.id, title: `${card.icon} ${card.title}`, duration: 3, effect: { ...card.effect } });
  st.activeInitiatives = st.activeInitiatives.slice(0, 4);
  logStory(card.desc);
  addPopup(`${card.icon} ${card.title}`, W / 2, 156, COL.gold, 12);
  if (card.effect.money) addPopup(`${card.effect.money > 0 ? '+' : ''}$${card.effect.money}`, W / 2, 182, card.effect.money > 0 ? COL.grn : COL.red, 10);
  playSuccess();
  refreshStrategyOffers();
  saveRun();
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
  let debtEvent = null;
  if (st.ventureDebt?.active) {
    const interestDue = Math.max(25, Math.round(st.ventureDebt.principal * st.ventureDebt.rate));
    st.money -= interestDue;
    st.runway = Math.max(0, st.runway - 1);
    debtLine = `The lender collected $${interestDue} in quarterly interest and described it as a vote of confidence. Nobody else used that phrase.`;
    debtEvent = 'interest';
    addPopup(`🏦 INTEREST -$${interestDue}`, W / 2, 174, COL.red, 10);
    adjustStanding('CoastalShadow', 4);
    adjustStanding('NativeHollows', -2);

    if (st.ventureDebt.dueQuarter !== null && st.quarter >= st.ventureDebt.dueQuarter) {
      const principalDue = st.ventureDebt.principal;
      st.money -= principalDue;
      addPopup(`📜 NOTE DUE -$${principalDue}`, W / 2, 198, COL.red, 11);
      debtLine = `${debtLine ? debtLine + ' ' : ''}The full note matured this quarter, so $${principalDue} of principal was vacuumed out of the treasury before anyone could say 'strategic flexibility.'`;
      debtEvent = 'maturity';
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
    debtEvent = debtEvent === 'maturity' ? 'rollover' : 'issued';
    addPopup(`🏦 VENTURE DEBT +$${principal}`, W / 2, 174, COL.gold, 10);
    adjustStanding('CoastalShadow', 8);
    adjustStanding('NativeHollows', -4);
  }

  st.currentReviewDebtLine = debtLine;
  st.lastQuarterDebtEvent = debtEvent;
  st.lastQuarterDebtEventQuarter = debtEvent ? st.quarter : null;

  refreshStrategyOffers();
  const line = DIALOGUE.quarters[(st.quarter - 1) % DIALOGUE.quarters.length];
  logStory(line);
  addPopup(`📆 QUARTER ${st.quarter}`, W / 2, 118, COL.gold, 15);
  addPopup(line, W / 2, 146, COL.cyan, 8);
  if (debtLine) {
    logStory(debtLine);
    addPopup(debtLine, W / 2, 224, COL.ora, 6, 4.2);
  }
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
    addPopup(`🏅 ${milestone.label}`, W / 2, 118, COL.gold, 12);
    logStory(milestone.text);
  }
}

function maybeAuditEvent() {
  const triggerChance = clamp((st.auditRisk - 38) / 120, 0, 0.45);
  if (Math.random() > triggerChance) return;
  const line = DIALOGUE.audit[Math.floor(Math.random() * DIALOGUE.audit.length)];
  const fine = 350 + Math.floor(Math.random() * 550);
  st.money -= fine;
  st.compliance = clamp(st.compliance - 6, 0, 100);
  st.reputation = clamp(st.reputation - 4, 0, 100);
  st.auditRisk = clamp(st.auditRisk - 10, 0, 100);
  logStory(`[Audit] ${line}`);
  addPopup(`🧾 AUDIT -$${fine}`, W / 2, 118, COL.red, 12);
  // CS-5 Hook 4 — audit fires: ministry satisfied; apothecary notes vulnerability
  adjustStanding('PredictiveCompliance', 5);   // Magistrate Ledger pleased
  adjustStanding('AlgorithmicApprovals', 3);   // algorithm notes the infraction
  adjustStanding('NativeHollows', 2);          // locals appreciate accountability
  adjustStanding('Vastcart', -4);              // home office is embarrassed
}

// ── END CS-7 IDENTITY TABLE ──────────────────────────────────────────────────
function startNewRun(worldId = 1) {
  Object.assign(st, getFreshState());
  // GP-8-EXT / FINAL: reset the once-per-session reskin announcement so a fresh
  // run re-announces the first variant. (_variantRewardApplied and
  // _lastPivotChoiceId live on the per-spawn mini instance created by
  // createMinigameInstance, so they reset automatically every new minigame and
  // need no explicit clearing here.)
  _variantAnnouncedOnce = false;
  applyMetaToState();
  st.runActive = true;
  st.currentWorld = clamp(worldId, 1, WORLDS.length);
  if (!st.worldsUnlocked.includes(st.currentWorld)) st.worldsUnlocked.push(st.currentWorld);
  st.worldProgress = {};
  st.holeInWorld = 1;
  st.caddy = CADDIES[0];
  st.screen = 'playing';
  initTeam();
  refreshStrategyOffers();
  logStory(DIALOGUE.initiatives[Math.floor(Math.random() * DIALOGUE.initiatives.length)]);
  st.oppFinished = false;
  resetBall();
  maybeShowTouchOnboarding();
  addPopup('⛳ TEE OFF!', W / 2, H / 2 - 40, COL.gold, 18, 1.8);
  addBurst(W / 2, H / 2 - 10, COL.gold, 22);
  playSuccess();
  saveRun();
}

function updateFunding() {
  let tier = 0;
  for (let i = 0; i < FUNDING_THRESHOLDS.length; i++) {
    if (st.money >= FUNDING_THRESHOLDS[i]) tier = i;
  }
  const prev = st.funding;
  st.funding = clamp(tier, 0, FUNDING_ROUNDS.length - 1);
  if (st.funding > prev) {
    addPopup(`📈 ${FUNDING_ROUNDS[st.funding]}!`, W / 2, 130, COL.gold, 14);
    addBurst(W / 2, 150, COL.gold, 18);
    playSuccess();
  }
}

function getClubPowerBonus() {
  return st.equipment.find(e => e.id === 'driver' && e.equipped) ? 0.15 : 0;
}

function getAccuracyBonus() {
  let bonus = st.equipment.find(e => e.id === 'putter' && e.equipped) ? 10 : 0;
  if (st.powerups.find(p => p.id === 'accuracy' && p.owned)) bonus += 8;
  return bonus;
}

function computeCrisisDebuff() {
  const result = { meterSpeedPenalty: 0, powerMultiplier: 1.0, anglePenalty: 0, burnPenalty: 0 };
  if (!st.ledger) return result;

  // CS-10 PERF: this runs every frame (via getMeterSpeed + drawCrisisDebuffHUD).
  // Switched Object.entries() to a plain for-in loop to avoid allocating an
  // array of [key,val] pairs each frame. Same logic and result.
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
    const dialoguePool = DIALOGUE.boardroom_v2 && DIALOGUE.boardroom_v2.length
      ? DIALOGUE.boardroom_v2
      : DIALOGUE.boardroom_default;
    const line = dialoguePool[Math.floor(Math.random() * dialoguePool.length)];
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
      st.equity = clamp(st.equity - 2, 10, 100);
      // CS-5 Hook 3b — equity dilution: Migratory Founders circling; locals unimpressed
      adjustStanding('MigratoryFounders', 4);
      adjustStanding('NativeHollows', -2);
    }
    st.boardOpen = true;
    st.screen = 'playing';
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
    { text: 'Glassdoor leak',                      equity:  -2, color: COL.red,  reputation: -5,
      standing: { NativeHollows: 5, Vastcart: -5, PredictiveCompliance: -3 } },
    { text: 'Product Hunt bump',                   score:  900, color: COL.cyan, hype:  5,
      standing: { CursorSpectacles: 6, MigratoryFounders: 4 } },
    { text: 'Mandatory synergy summit',            money: -250, color: COL.ora,  compliance: -3, hype: 2,
      standing: { CommitteeUnnecessarySynergy: 8, NativeHollows: -4 } },
    { text: 'Retail pilot whispers',               money:  550, color: COL.gold, reputation:  4,
      standing: { Vastcart: 6, Forgeharvest: 3 } },
    { text: 'Magistrate Ledger files a query',     money: -300, color: COL.ora,  compliance: -4,
      standing: { PredictiveCompliance: 5, AlgorithmicApprovals: 3, Vastcart: -2 } },
    { text: 'Lord Buzzwick spots you mid-swing',   color: COL.dim,
      standing: { MechanicalCrow: 4, NativeHollows: -3 } },
    { text: 'Goodwife Henrietta writes a letter',  color: COL.cyan, reputation: 3,
      standing: { NativeHollows: 8, MigratoryFounders: -4, CursorSpectacles: -3 } },
  ];
  const ev = events[Math.floor(Math.random() * events.length)];
  if (ev.money)      st.money      += ev.money;
  if (ev.score)      st.score      += ev.score;
  if (ev.equity)     st.equity      = clamp(st.equity + ev.equity, 10, 100);
  if (ev.reputation) st.reputation  = clamp(st.reputation + ev.reputation, 0, 100);
  if (ev.hype)       st.hype        = clamp(st.hype + ev.hype, 0, 100);
  if (ev.compliance) st.compliance  = clamp(st.compliance + ev.compliance, 0, 100);
  // Apply faction standing deltas
  if (ev.standing) {
    for (const [faction, delta] of Object.entries(ev.standing)) {
      adjustStanding(faction, delta);
    }
  }
  logStory(`${ev.text}.`);
  addPopup(`${ev.text}${ev.money ? ` ${ev.money > 0 ? '+' : ''}$${ev.money}` : ''}`, W / 2, 110, ev.color, 10);
}

function endRun(msg = '') {
  st.runActive = false;
  st.boardMessage = msg;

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

  // CS-7: snapshot ceremony BEFORE clearRun() wipes the ledger
  st.gameOverCeremony = computeCeremony();
  st.ceremonyPhase = 0;

  st.leaderboard.push({
    score: st.score,
    money: st.money,
    funding: FUNDING_ROUNDS[st.funding],
    world: st.currentWorld,
    holes: st.totalHolesCleared,
    quarter: st.quarter,
    reputation: st.reputation,
    hype: st.hype,
    date: Date.now()
  });
  st.leaderboard.sort((a, b) => b.score - a.score);
  st.leaderboard = st.leaderboard.slice(0, 12);
  logStory(`Run ended in Q${st.quarter} with REP ${Math.round(st.reputation)} and HYPE ${Math.round(st.hype)}.`);
  saveMeta();
  clearRun();

  st.screen = 'gameover'; // set after clearRun so transition doesn't flicker
  playFail();
}

// CS-6: drawCrisisDebuffHUD — compact debuff indicator below the runway strip.
// Shown only when computeCrisisDebuff() returns non-zero values.
// Pulses at ~1 Hz to draw attention without being overwhelming.
function drawCrisisDebuffHUD() {
  const debuff = computeCrisisDebuff();
  const hasDebuff = debuff.meterSpeedPenalty > 0 || debuff.powerMultiplier < 1.0
                 || debuff.anglePenalty > 0 || debuff.burnPenalty > 0;
  if (!hasDebuff) return;

  // CS-10 PERF: removed an unused per-frame Object.entries().filter().map()
  // allocation here — the "collapsed" list it produced was never rendered.

  // Build compact debuff tokens
  const tokens = [];
  if (debuff.meterSpeedPenalty > 0)  tokens.push(`⚡+${debuff.meterSpeedPenalty}spd`);
  if (debuff.powerMultiplier < 1.0)  tokens.push(`💥${((1 - debuff.powerMultiplier) * 100).toFixed(0)}%pwr`);
  if (debuff.anglePenalty > 0)       tokens.push(`🎯±${debuff.anglePenalty}°`);
  if (debuff.burnPenalty > 0)        tokens.push(`💸+$${debuff.burnPenalty}`);

  const pulse = 0.7 + 0.3 * Math.sin(st.time * 6.2);
  const stripY = 76; // just below the runway strip
  const stripH = 16;

  X.save();
  X.globalAlpha = pulse;
  rect(0, stripY, W, stripH, 'rgba(100,0,0,0.55)');
  txt(`⚔ BLOOD FEUD ACTIVE: ${tokens.join('  ')}`, W / 2, stripY + stripH / 2, 5, '#ff9999', false);
  X.globalAlpha = 1;
  X.restore();
}

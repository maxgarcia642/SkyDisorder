// SkyDisorder — The swing, the ball, the hole and everything drawn while playing.

function resetBall() {
  const world = getWorld();
  const startX = Math.max(150, world.holeX - 450 + Math.random() * 50);
  const startY = world.holeY + 150 + Math.random() * 50; // Dynamic starting position

  st.ballX = startX;
  st.ballY = startY;
  st.ballZ = 0;
  st.ballVX = 0;
  st.ballVY = 0;
  st.ballVZ = 0;
  st.ballFlying = false;
  st.ballSpin = 0;
  // USER-PLAYTEST-FIX — golfer stands at the tee; he no longer flies with the ball
  st.golferX = startX;
  st.golferY = startY;

  if (!st.oppFinished) {
    st.oppX = startX + 10 + Math.random() * 20;
    st.oppY = startY - 10 + Math.random() * 20;
    st.oppZ = 0;
    st.oppVX = 0;
    st.oppVY = 0;
    st.oppVZ = 0;
    st.oppFlying = false;
    st.oppSpin = 0;
  }

  // st.camX = 0; // REMOVED to allow smooth lerping
  // st.camY = 0; // REMOVED to allow smooth lerping

  st.swingPhase = 'ready';
  st.power = 0;
  st.acc = 50;
  st.dir = 1;
  st.swingAnim = 0;
  st.windX = rand(-1.8, 1.8) * world.difficulty;
  st.club = st.club || 'Iron';
  st.pregateModifier = null;
  st.chaosLandingMod = { x: 0, y: 0 };
  st.chaosActive = false;
  st.chaosMini = null;
}

function maybeShowTouchOnboarding() {
  const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
  if (!isTouch || st.touchOnboardingShown) return;
  addPopup(pickTouchTooltip(), W / 2, H - 40, COL.cyan, 8, 4.5);
  st.touchOnboardingShown = true;
  saveMeta();
  saveRun();
}

// ── END FACTION CRISIS DEBUFFS ───────────────────────────────────────────────
function getMeterSpeed() {
  let speed = 150;
  if (st.equipment.find(e => e.id === 'gloves' && e.equipped)) speed -= 28;
  const active = st.roster[0];
  if (active && active === 'fast_food_fiona') speed -= 12;
  // CS-6: crisis debuff — collapsed factions speed up the meter (harder to stop)
  const debuff = computeCrisisDebuff();
  speed += debuff.meterSpeedPenalty;
  return speed;
}

// ── END GP-8-EXT / NEXT-STEP-FACTION-REWARDS ─────────────────────────────────
function applyMinigameModifier(perf) {
  if (!perf || typeof perf !== 'object') return;
  const safe = {
    angleDeviation: clamp(perf.angleDeviation || 0, -25, 25),
    powerBoost:     clamp(perf.powerBoost     || 0, -0.30, 0.30),
    chaosFactor:    clamp(perf.chaosFactor    || 0, 0, 1)
  };
  st.pregateModifier = {
    angleDeviation: safe.angleDeviation,
    powerBoost: 1 + safe.powerBoost,
    chaosFactor: safe.chaosFactor
  };
  const popText = buildModifierPopupText(safe);
  if (popText) addPopup(popText, W / 2, 140, COL.cyan, 8);
}

function startPregate() {
  if (consumeOwnedPowerup('skip')) {
    addPopup('⏭️ Minigame skipped!', W / 2, 170, COL.cyan, 12);
    st.swingPhase = 'power';
    st.power = 0;
    st.dir = 1;
    return;
  }
  // Phase 2: use world minigame pool
  const pool = getMinigamePool('pregate');
  const id = chooseGame(pool);
  st.pregateMini = createMinigameInstance(id, { worldId: st.currentWorld, holeIndex: st.holeInWorld });
  st.pregateActive = true;
  // Balance: timer scales from 25s (World 1) to 12s (World 8), floor of 12s, but we will slightly speed it up
  st.pregateTimer = Math.max(10, 20 - (st.currentWorld - 1) * 1.5);
  st.screen = 'pregate';
  // Show announcer quip
  if (st.pregateMini._announcer) addPopup(st.pregateMini._announcer, W / 2, 80, COL.gold, 7);
  playClick();
}

function finishPregate(perf) {
  // Phase 2: perf can be either a number (legacy) or an object (new contract)
  if (typeof perf === 'object' && perf.angleDeviation !== undefined) {
    applyMinigameModifier(perf);
  } else {
    const performance = clamp(typeof perf === 'number' ? perf : 50, 0, 100);
    const devScale = (1 - performance / 100) * 15;
    const angleDeviation = gaussian(0, devScale);
    const powerBoost = 1 + performance / 100 * 0.3;
    const chaosFactor = performance < 60 ? (60 - performance) / 60 : 0;
    st.pregateModifier = { angleDeviation, powerBoost, chaosFactor };
    if (performance > 84) addPopup('🔥 Great prep!', W / 2, 140, COL.grn, 12);
  }

  // Show announcer quip on finish
  if (st.pregateMini && st.pregateMini._announcer) {
    const score = st.pregateMini.getScore();
    const won = score >= 50;
    const flavor = pickFlavor(st.pregateMini.variant || st.pregateMini.id, won);
    if (flavor) addPopup(flavor, W / 2, 160, won ? COL.grn : COL.ora, 8);
    applyVariantFactionReward(st.pregateMini, won); // GP-8-EXT / NEXT-STEP-FACTION-REWARDS
  }

  // CS-5 Hook 7 — pregate minigame score → faction standings
  // Great prep: MechanicalCrow appreciates efficiency; NativeHollows appreciate effort
  // Poor prep: PredictiveCompliance notes the chaos
  const pregateScore = st.pregateMini ? st.pregateMini.getScore() : 50;
  if (pregateScore >= 80) {
    adjustStanding('MechanicalCrow', 2);
    adjustStanding('Vastcart', 2);
  } else if (pregateScore < 35) {
    adjustStanding('PredictiveCompliance', -2);
    adjustStanding('CommitteeUnnecessarySynergy', -1);
  }

  cleanupMini(st.pregateMini);
  st.pregateMini = null;
  st.pregateActive = false;
  st.screen = 'playing';
  st.swingPhase = 'power';
  st.power = 0;
  st.dir = 1;
}

function startChaos() {
  // Balance: chaos chance rises with world difficulty + poor pregate performance
  const base = 0.15 + getWorld().difficulty * 0.08;
  const chaosBonus = st.pregateModifier ? st.pregateModifier.chaosFactor * 0.25 : 0;
  const chance = Math.min(base + chaosBonus, 0.75); // cap at 75%
  if (Math.random() > chance) return;
  const id = chooseGame(getMinigamePool('chaos'));
  st.chaosMini = createMinigameInstance(id);
  st.chaosActive = true;
  // Balance: chaos timer scales from 6s (World 1) down to 3s (World 8)
  st.chaosTimer = Math.max(3, 5 - (st.currentWorld - 1) * 0.42);
  st.screen = 'chaos';
}

function endChaos() {
  if (!st.chaosActive) return;
  const perf = st.chaosMini ? st.chaosMini.getPerformance() : null;
  const scalar = perfToScalar(perf);
  const world = getWorld();
  const dx = world.holeX - st.ballX;
  const dy = world.holeY - st.ballY;
  const pull = (scalar - 50) / 100;
  st.chaosLandingMod = {
    x: dx * pull * 0.25,
    y: dy * pull * 0.25,
  };
  if (st.chaosMini) {
    const won = scalar >= 50;
    const flavor = pickFlavor(st.chaosMini.variant || st.chaosMini.id, won);
    if (flavor) addPopup(flavor, W / 2, 170, won ? COL.grn : COL.red, 8);
    applyVariantFactionReward(st.chaosMini, won); // GP-8-EXT / NEXT-STEP-FACTION-REWARDS
  }
  // CS-5 Hook 8 — chaos minigame score → faction standings
  // Clean chaos resolution: Predictive Compliance approves order amid chaos
  // Messy chaos: CoastalShadow relishes the disorder
  if (scalar >= 70) {
    adjustStanding('PredictiveCompliance', 3);  // ministry approves of composure
    adjustStanding('Vastcart', 1);
  } else if (scalar < 30) {
    adjustStanding('CoastalShadow', 4);         // contrarian baron delights
    adjustStanding('CommitteeUnnecessarySynergy', 2); // committee files an incident report
    adjustStanding('PredictiveCompliance', -2);
  }

  cleanupMini(st.chaosMini);
  st.chaosMini = null;
  st.chaosActive = false;
  if (st.ballFlying) st.screen = 'playing';
}

function applySwing() {
  st.strikes++;
  st.totalStrokes++;
  // USER-PLAYTEST-FIX — Lobbyist Umbrella: cancels wind for this swing
  if (st.windX !== 0 && consumeOwnedPowerup('umbrella')) {
    st.windX = 0;
    addPopup('🌂 The wind has been lobbied away.', W / 2, 120, COL.cyan, 8, 2.5);
  }
  const powerPct = st.power / 100;
  const accNormalized = (st.acc - 50) / 50;
  const mod = st.pregateModifier || { angleDeviation: 0, powerBoost: 1, chaosFactor: 0 };
  const clubPower = st.club === 'Driver' ? 1.14 : st.club === 'Putter' ? 0.48 : 1;
  const clubLift = st.club === 'Driver' ? 0.86 : st.club === 'Putter' ? 0.22 : 1;
  const eqPower = getClubPowerBonus();
  const eqAcc = getAccuracyBonus() / 100;

  // CS-6: apply faction crisis debuffs — angle scatter and power penalty
  const crisis = computeCrisisDebuff();
  // anglePenalty scatters randomly left or right (not always the same direction)
  const crisisAngleRad = crisis.anglePenalty > 0
    ? (Math.random() < 0.5 ? 1 : -1) * crisis.anglePenalty * Math.PI / 180
    : 0;
  const rad = mod.angleDeviation * Math.PI / 180 + crisisAngleRad;
  
  const world = getWorld();
  const dx = world.holeX - st.ballX;
  const dy = world.holeY - st.ballY;
  const baseAng = Math.atan2(dy, dx);
  const finalAng = baseAng + rad + accNormalized * 0.5;

  // crisis.powerMultiplier stacks on top of pregateModifier's powerBoost
  const totalPower = mod.powerBoost * crisis.powerMultiplier;
  st.ballVX = Math.cos(finalAng) * (5.8 + (powerPct + eqPower) * 6.4) * clubPower * totalPower;
  st.ballVY = Math.sin(finalAng) * (4.0 + (powerPct + eqPower) * 2.0) * clubPower + st.windX * 0.35;
  st.ballVZ = (7.5 + powerPct * 5.8) * clubLift * totalPower;
  st.ballFlying = true;
  st.swingPhase = 'flying';
  st.pregateModifier = null; // Consume once (Fix #12)
  st.shake = 12; // increased juice
  addBurst(st.ballX - st.camX + 10, st.ballY - st.camY - 10, COL.white, 24, 140);
  addPopup('THWACK!', st.ballX - st.camX + 70, st.ballY - st.camY - 35, COL.yel, 14);
  playSwing();
  startChaos();
}

function applyOpponentSwing() {
  st.oppStrokes++;
  const world = getWorld();
  const dx = world.holeX - st.oppX;
  const dy = world.holeY - st.oppY;
  const dist = Math.hypot(dx, dy);
  
  // Opponent AI behavior
  // Difficulty scales accuracy. Early worlds have higher spread.
  const spreadBase = 0.52 / Math.sqrt(world.difficulty);
  const spread = spreadBase * (0.8 + Math.random() * 0.4);
  
  // Power adjustment: try to land close but not overshoot.
  // "Greed" factor: if player is ahead (fewer strokes), opponent might take riskier, high-power shots.
  const isBehind = st.oppStrokes > st.strikes;
  const greed = isBehind ? 1.15 : 1.0;
  
  const powerVar = (0.85 + Math.random() * 0.3) * greed;
  const power = Math.min(1.2, (dist / 440) * powerVar);
  const ang = Math.atan2(dy, dx) + (Math.random() - 0.5) * spread;
  
  st.oppVX = Math.cos(ang) * (5.5 + power * 6.8);
  st.oppVY = Math.sin(ang) * 4.2;
  st.oppVZ = 7.0 + power * 6.2;
  
  st.oppFlying = true;
  st.oppTimer = 2.0 + Math.random() * 1.5;
  st.shake = Math.max(st.shake, 4); // Small shake when opponent hits
  
  addBurst(st.oppX - st.camX + 10, st.oppY - st.camY - 10, COL.dim, 16, 110);
  addPopup('SWOOSH!', st.oppX - st.camX + 30, st.oppY - st.camY - 20, COL.dim, 10);
}

function landOpponent() {
  st.oppFlying = false;
  st.oppZ = 0;
  const world = getWorld();
  const d = Math.hypot(st.oppX - world.holeX, st.oppY - world.holeY);
  
  let hazard = false;
  for (const h of world.hazards) {
    const nx = (st.oppX - h.x) / h.rx;
    const ny = (st.oppY - h.y) / h.ry;
    if (nx * nx + ny * ny <= 1) hazard = true;
  }

  if (d < 48 && !hazard) {
    addPopup('OPPONENT SCORES!', st.oppX - st.camX, st.oppY - st.camY - 20, COL.red, 14);
    st.oppFinished = true;
    st.oppFinalStrokes = st.oppStrokes;
    st.oppZ = -1000; // bury it so it's not visible
    st.shake = 10;
    playExplode(); 
    if (st.strikes > st.oppFinalStrokes) {
      setTimeout(() => { if (st.runActive) endRun('Opponent beat you in fewer strokes!') }, 1500);
    }
  } else {
    // Reset like player
    if (hazard) st.oppStrokes += 1; // 1 penalty stroke
    addPopup(hazard ? 'OPP: SPLASH!' : 'OPP: MISSED!', st.oppX - st.camX, st.oppY - st.camY - 22, COL.ora, 12);
    const startX = Math.max(150, world.holeX - 450 + Math.random() * 50);
    const startY = world.holeY + 150 + Math.random() * 50;
    st.oppX = startX;
    st.oppY = startY;
    st.oppVX = 0;
    st.oppVY = 0;
    st.oppVZ = 0;
    st.oppTimer = 2.0;
    st.shake = 4;
    addBurst(st.oppX - st.camX, st.oppY - st.camY, COL.ora, 8, 60);
  }
}

function landBall() {
  if (st.chaosActive) endChaos();
  st.ballX += st.chaosLandingMod.x;
  st.ballY += st.chaosLandingMod.y;
  st.chaosLandingMod = { x: 0, y: 0 };
  st.ballFlying = false;
  st.ballZ = 0;

  const world = getWorld();
  const d = Math.hypot(st.ballX - world.holeX, st.ballY - world.holeY);
  const hazard = getLandingHazard();

  if (d < 48 && !hazard) {
    const quality = 1 - d / 48;
    st.shake = 15;
    addBurst(st.ballX - st.camX, st.ballY - st.camY, COL.gold, 32, 150);
    finishHole(quality);
    return;
  }

  st.streak = 0;
  // CS-1: track consecutive missed holes for pivot crisis trigger
  st.consecutiveLosses = (st.consecutiveLosses || 0) + 1;
  // USER-PLAYTEST-FIX — Mulligan Memo: this miss costs no strike
  if (consumeOwnedPowerup('mulligan')) {
    st.strikes = Math.max(0, st.strikes - 1);
    addPopup('🔁 MULLIGAN MEMO FILED — stroke expunged', W / 2, 140, COL.gold, 9, 3);
  } else if (hazard) {
    st.strikes += 1; // 1 penalty stroke
  }
  st.shake = 6;
  addBurst(st.ballX - st.camX, st.ballY - st.camY, hazard ? COL.cyan : COL.red, 12, 80);
  addPopup(hazard ? `${hazard === 'water' ? '🌊 SPLASH!' : '🏖️ BUNKERED!'}` : 'MISSED!', st.ballX - st.camX, st.ballY - st.camY - 22, COL.red, 12);
  // HUMOR-SHARPEN + JUICE — mean announcer stinger and a floating emoji on misses
  addPopup(pickRandom(MISS_STINGERS), W / 2, 236, '#f8b4b4', 6, 3.2);
  addPopup(hazard === 'water' ? '🐟' : hazard === 'sand' ? '🏜️' : '📉', st.ballX - st.camX + rand(-16, 16), st.ballY - st.camY - 46, COL.white, 14, 2.2);

  // CS-5 Hook 2 — hazard type → faction standings
  if (hazard === 'water') {
    adjustStanding('Forgeharvest', -3);   // logistics empire is not impressed
    adjustStanding('NativeHollows', -1);  // locals wince
  } else if (hazard === 'sand') {
    adjustStanding('FarmableFractions', 2); // Brother Tillage enjoys the soil involvement
  }

  if (st.oppFinished && st.strikes > st.oppFinalStrokes) {
    if (st.runActive) endRun('Opponent beat you in fewer strokes!');
  } else if (st.money <= 0 || st.runway <= 0 || st.equity <= 0) {
    endRun();
  } else {
    setTimeout(() => resetBall(), 350);
  }
  playFail();
}

function getLandingHazard() {
  const world = getWorld();
  for (const h of world.hazards) {
    const nx = (st.ballX - h.x) / h.rx;
    const ny = (st.ballY - h.y) / h.ry;
    if (nx * nx + ny * ny <= 1) return h.type;
  }
  return null;
}

function finishHole(quality) {
  // Determine if the player beat the opponent
  if (st.oppFinished && st.strikes > st.oppFinalStrokes) {
    if (st.runActive) endRun('Opponent beat you in fewer strokes!');
    return;
  }

  const activeArchetype = st.roster[0] || null;
  const holePar = getHolePar();
  
  st.oppFinished = false; // reset opponent state for the next hole
  st.oppTimer = 2.0;
  st.oppStrokes = 0;
  st.oppFinalStrokes = 0;

  const result = quality > 0.8 ? 'great' : quality > 0.55 ? 'good' : quality > 0.35 ? 'bad' : 'terrible';
  const scoreOutcome = classifyGolfScoreOutcome(st.strikes, holePar);
  const sponsor = getCurrentSponsor();
  const sponsorBonus = sponsor.rarity === 'legendary' ? 1.25 : sponsor.rarity === 'epic' ? 1.15 : 1.05;
  const critChance = st.equipment.find(e => e.id === 'cap' && e.equipped) ? 0.16 : 0.06;
  const crit = Math.random() < critChance;
  let scoreGain = Math.round((350 + quality * 950) * sponsorBonus * (crit ? 2 : 1));
  let cashGain = Math.round((180 + quality * 420) * sponsorBonus);

  if (st.roster.includes('rogers_rachel')) cashGain += 90;
  if (st.roster.includes('springdale_sergio')) scoreGain = Math.round(scoreGain * 1.12);
  if (st.roster.includes('remote_rick')) cashGain += 60;
  if (st.powerups.find(p => p.id === 'coffee' && p.owned)) {
    cashGain += 500;
    consumeOwnedPowerup('coffee');
  }

  const hypeBoost = Math.round(st.hype * 0.015);
  const repCash = Math.round(st.reputation * 0.9);
  scoreGain += hypeBoost;
  cashGain += repCash;

  st.score += scoreGain;
  st.money += cashGain;
  st.totalScoreEarned += scoreGain;
  st.totalMoneyEarned += cashGain;
  // CS-6: crisis burn penalty — PredictiveCompliance Blood Feud issues compliance fines
  const crisisBurn = computeCrisisDebuff();
  const totalBurn = st.burnRate + crisisBurn.burnPenalty;
  if (crisisBurn.burnPenalty > 0) {
    addPopup(`⚖ COMPLIANCE FINE −$${crisisBurn.burnPenalty}`, W / 2, 212, COL.red, 7, 3.5);
  }
  st.money -= totalBurn;
  st.runway -= 1;
  st.valuation += Math.round(scoreGain * 1.6 + st.hype * 10);
  st.streak += 1;
  st.totalHolesCleared += 1;
  st.worldProgress[st.currentWorld] = (st.worldProgress[st.currentWorld] || 0) + 1;
  st.holeInWorld = st.worldProgress[st.currentWorld] + 1;
  st.reputation = clamp(st.reputation + (result === 'great' ? 3 : result === 'good' ? 1 : -2), 0, 100);
  st.hype = clamp(st.hype + (crit ? 4 : result === 'great' ? 2 : 0), 0, 100);
  st.compliance = clamp(st.compliance + (result === 'terrible' ? -2 : 0), 0, 100);
  st.auditRisk = clamp(st.auditRisk + (st.hype > 75 ? 2 : 0) + (result === 'terrible' ? 3 : 0), 0, 100);

  // CS-5 Hook 1 — hole outcome → faction standings
  // Vastcart rewards consistent performance; NativeHollows reward restraint.
  if (result === 'great') {
    adjustStanding('Vastcart', 3);
    adjustStanding('NativeHollows', 2);
  } else if (result === 'good') {
    adjustStanding('Vastcart', 1);
  } else if (result === 'bad') {
    adjustStanding('Vastcart', -1);
    adjustStanding('NativeHollows', 1); // locals appreciate humility
  } else { // terrible
    adjustStanding('Vastcart', -3);
    adjustStanding('CommitteeUnnecessarySynergy', -2); // committee clucks its tongue
  }
  if (crit) adjustStanding('CursorSpectacles', 3); // hype crowd notices the clutch

  addPopup(`${crit ? '⚡ CRIT ' : ''}+${scoreGain} pts`, W / 2, 160, crit ? COL.gold : COL.grn, 14);
  addPopup(`+$${cashGain}`, W / 2, 188, COL.cyan, 11);
  if (activeArchetype) {
    const reaction = getShotReactionLine(activeArchetype, scoreOutcome, result);
    if (reaction) addPopup(reaction, W / 2, 214, result === 'great' || result === 'good' ? COL.gold : COL.ora, 7, 3.8);
  }
  addBurst(world.holeX - st.camX, world.holeY - st.camY - 12, crit ? COL.gold : COL.yel, 20, 140);
  // JUICE — floating emoji fountain on every cleared hole, scaled by quality
  const holeEmojis = crit ? ['⚡', '💰', '🏆', '🔥'] : result === 'great' ? ['💰', '🎉', '⛳'] : result === 'good' ? ['💵', '👏'] : ['🪙', '📋'];
  holeEmojis.forEach((em, ei) => {
    addPopup(em, world.holeX - st.camX + rand(-34, 34), world.holeY - st.camY - 8 - ei * 12, COL.white, 13, 2 + ei * 0.3);
  });
  playHit();

  processInitiativesAfterHole();
  updateQuarterProgress();
  updateFunding();
  updateTeamAfterHole(result);
  maybeBoardMeeting();
  maybeRaiseThreat();
  maybeEvent();
  maybeAuditEvent();
  if (maybeUnlockWorld()) return; // IPO triggered
  evaluateMilestones();

  // A completed hole resets consecutive losses
  st.consecutiveLosses = 0;

  if (st.money <= 0 || st.runway <= 0 || st.strikes >= st.maxStrikes || st.equity <= 0) {
    endRun();
    return;
  }

  // CS-1/CS-2: post-hole overlay sequencing.
  // resolvePostHole handles the priority chain so pitch and quarterly
  // never fire on the same hole and control always returns to gameplay.
  resolvePostHole();
}

// CS-1/CS-2: post-hole overlay sequencer.
// Priority (highest first):
//   1. Quarterly Review  — every 3rd hole  (3, 6, 9, 12, …)
//   2. Investor Pitch    — every 4th hole starting at 2  (2, 5, 9, 13, …)
//      hole 9 is claimed by quarterly (9%3===0), so pitch skips it.
//   3. Ceremonial Spoon  — whenever conditions are met
//   4. Normal play
// Both use idempotent ShownForHole maps: a reload never double-fires.
// Dismissal of each overlay calls onQuarterlyResolved / onPitchResolved,
// which call resetBall() (with double-reset guard) and saveRun().
function resolvePostHole() {
  const h = st.totalHolesCleared; // already incremented by finishHole

  // Quarterly Review: holes 3, 6, 9, 12, …
  if (h > 0 && h % 3 === 0 && !st.quarterlyShownForHole[h]) {
    st.quarterlyShownForHole[h] = true;
    saveMeta(); saveRun();           // save before overlay so reload is safe
    triggerQuarterlyReview();
    return; // resetBall called by clickReview on dismiss
  }

  // Investor Pitch: holes 2, 5, 9, 13, … (every 4, starting at 2, skips
  // any hole already claimed by quarterly)
  if (h > 0 && (h - 2) % 4 === 0 && !st.pitchShownForHole[h]) {
    st.pitchShownForHole[h] = true;
    saveMeta(); saveRun();           // save before overlay so reload is safe
    triggerPitchGauntlet();
    return; // resetBall called by onPitchResolved on dismiss
  }

  // Ceremonial Spoon Check
  const pendingSpoon = checkSpoonAwards();
  if (pendingSpoon) {
    saveMeta(); saveRun();
    triggerSpoonCeremony(pendingSpoon);
    return;
  }

  // Normal flow: advance to next hole immediately
  resetBall();
  saveMeta();
  saveRun();
}

// CS-10 PERF: hoisted out of drawBackground so the constant tree layout isn't
// re-allocated as a fresh array (with four object literals) every frame.
const BG_TREES = [
  { x: 30, y: 190 }, { x: 64, y: 196 }, { x: 690, y: 190 }, { x: 724, y: 196 }
];

function drawBackground(camX = 0, camY = 0) {
  // Blood Feud State Check
  const isBloodFeud = hasBloodFeud();
  if (isBloodFeud) {
    const bgFeud = loadSprite('assets/bg_blood_feud.webp');
    if (bgFeud.complete && bgFeud.naturalWidth) {
      X.drawImage(bgFeud, 0, 0, W, H);
      // Add a menacing pulse
      const pulse = 0.05 + Math.sin(st.time * 4) * 0.05;
      X.fillStyle = `rgba(255, 0, 0, ${pulse})`;
      X.fillRect(0, 0, W, H);
      
      // Draw some heat distortion lines
      X.strokeStyle = 'rgba(255, 50, 0, 0.15)';
      X.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        const offset = (st.time * 60 + i * 40) % H;
        X.beginPath();
        X.moveTo(0, offset);
        X.lineTo(W, offset);
        X.stroke();
      }
      return;
    }
  }

  const world = getWorld();
  const g = X.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, world.sky[0]);
  g.addColorStop(0.34, world.sky[1]);
  g.addColorStop(0.35, world.ground);
  g.addColorStop(1, '#051005');
  X.fillStyle = g;
  X.fillRect(0, 0, W, H);

  for (let i = 0; i < 4; i++) {
    const cx = ((100 + i * 170 + Math.sin(st.time * 0.2 + i) * 16) - camX * 0.2) % (W + 100);
    const drawX = cx < -100 ? cx + W + 200 : cx;
    X.fillStyle = 'rgba(255,255,255,0.55)';
    X.beginPath();
    X.ellipse(drawX, 56 + i % 2 * 8, 50, 14, 0, 0, Math.PI * 2);
    X.fill();
  }

  X.fillStyle = '#184f18';
  X.beginPath();
  X.moveTo(0, 192 - camY * 0.1);
  for (let x = 0; x <= W; x += 30) {
    const realX = x + camX * 0.5;
    X.quadraticCurveTo(x + 15, 174 + Math.sin(realX * 0.03) * 14 - camY * 0.1, x + 30, 192 - camY * 0.1);
  }
  X.lineTo(W, H);
  X.lineTo(0, H);
  X.fill();

  for (let i = 0; i < 10; i++) {
    const y = 186 + i * 38 - camY * (0.2 + i * 0.05);
    if (y > 170 && y < H) {
      X.fillStyle = i % 2 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.02)';
      X.fillRect(0, y, W, 38);
    }
  }

  for (const t of BG_TREES) {
    const tx = t.x - camX * 0.8;
    const ty = t.y - camY * 0.2;
    if (tx > -20 && tx < W + 20) {
      rect(tx - 3, ty, 6, 28, '#5d4037');
      X.fillStyle = '#2f7d32';
      X.beginPath(); X.moveTo(tx, ty - 18); X.lineTo(tx - 15, ty + 4); X.lineTo(tx + 15, ty + 4); X.closePath(); X.fill();
    }
  }

  for (const h of world.hazards) {
    const hx = h.x - camX;
    const hy = h.y - camY;
    if (hx + h.rx > 0 && hx - h.rx < W && hy + h.ry > 0 && hy - h.ry < H) {
      if (h.type === 'sand') {
        X.fillStyle = COL.sand;
        X.beginPath(); X.ellipse(hx, hy, h.rx, h.ry, 0, 0, Math.PI * 2); X.fill();
        X.fillStyle = 'rgba(255,255,255,0.16)';
        X.beginPath(); X.ellipse(hx + 8, hy - 2, h.rx * 0.5, h.ry * 0.45, 0.2, 0, Math.PI * 2); X.fill();
      } else {
        X.fillStyle = COL.water;
        X.beginPath(); X.ellipse(hx, hy, h.rx, h.ry, 0, 0, Math.PI * 2); X.fill();
        X.fillStyle = 'rgba(255,255,255,0.22)';
        X.beginPath(); X.ellipse(hx - 15, hy - 6, h.rx * 0.35, h.ry * 0.2, -0.2, 0, Math.PI * 2); X.fill();
      }
    }
  }

  // Drawing the hole and flag was moved to drawHoleFlag
}

function drawHoleFlag() {
  const world = getWorld();
  const hx = world.holeX - st.camX;
  const hy = world.holeY - st.camY;
  if (hx > -20 && hx < W + 20 && hy > -60 && hy < H + 20) {
    X.fillStyle = '#111';
    X.beginPath(); X.arc(hx, hy, 10, 0, Math.PI * 2); X.fill();
    rect(hx - 1, hy - 52, 3, 52, '#f1c40f');
    const flap = Math.sin(st.time * 6) * 4;
    X.fillStyle = COL.flag;
    X.beginPath();
    X.moveTo(hx + 2, hy - 52);
    X.quadraticCurveTo(hx + 26 + flap, hy - 41, hx + 2, hy - 28);
    X.lineTo(hx + 28 + flap, hy - 41);
    X.closePath();
    X.fill();
  }
}

function drawGolfer() {
  const activeId = st.roster[0] || 'bentonville_chad';
  const c = ARCHETYPE_STATS[activeId] || ARCHETYPE_STATS.bentonville_chad;
  // USER-PLAYTEST-FIX — anchor to the swing spot, not the (possibly airborne) ball
  const gx = st.golferX ?? st.ballX;
  const gy = st.golferY ?? st.ballY;
  const x = gx - st.camX - 12;
  const y = gy - st.camY + 20;
  X.save();
  X.translate(x, y);
  const swing = st.swingPhase === 'swinging' ? Math.min(1, st.swingAnim / 0.35) : 0;
  X.rotate(-swing * 0.2);
  rect(-11, -58, 22, 14, c.color, 4, '#111', 1);
  rect(-9, -44, 18, 22, c.accent, 3, '#111', 1);
  rect(-8, -21, 6, 20, '#334155');
  rect(2, -21, 6, 20, '#334155');
  rect(-11, -66, 22, 10, c.accent, 4);
  X.fillStyle = '#f5c7a7';
  X.beginPath(); X.arc(0, -74, 8, 0, Math.PI * 2); X.fill();
  X.strokeStyle = '#cbd5e1';
  X.lineWidth = 3;
  X.beginPath();
  X.moveTo(5, -38);
  X.lineTo(26 + swing * 22, -18 + swing * 8);
  X.stroke();
  X.lineWidth = 4;
  X.beginPath();
  X.moveTo(24 + swing * 22, -20 + swing * 8);
  X.lineTo(42 + swing * 30, -2 + swing * 12);
  X.stroke();
  X.restore();
}

function drawOpponent() {
  if (st.oppFinished) return;
  const x = st.oppX - st.camX - 12; // adjust for visual alignment
  const y = st.oppY - st.camY + 20; // adjust to stand slightly behind ball
  
  if (x < -100 || x > W + 100 || y < -100 || y > H + 100) return; // optimize if totally offscreen
  
  X.save();
  X.translate(x, y);
  X.globalAlpha = 0.55; // ghosted appearance
  
  // Draw preview line if preparing swing
  if (st.oppTimer < 1.0 && !st.oppFlying) {
    const world = getWorld();
    const dx = world.holeX - st.oppX;
    const dy = world.holeY - st.oppY;
    const ang = Math.atan2(dy, dx);
    X.strokeStyle = 'rgba(255,100,100,0.3)';
    X.setLineDash([5, 5]);
    X.beginPath();
    X.moveTo(12, -20);
    X.lineTo(12 + Math.cos(ang) * 60, -20 + Math.sin(ang) * 60);
    X.stroke();
    X.setLineDash([]);
  }

  rect(-11, -58, 22, 14, '#ff4444', 4, '#111', 1);
  rect(-9, -44, 18, 22, '#aa0000', 3, '#111', 1);
  rect(-8, -21, 6, 20, '#222');
  rect(2, -21, 6, 20, '#222');
  rect(-11, -66, 22, 10, '#aa0000', 4);
  X.fillStyle = '#f5c7a7';
  X.beginPath(); X.arc(0, -74, 8, 0, Math.PI * 2); X.fill();
  
  const oppSwing = st.oppTimer > 0 && st.oppTimer < 0.35 && !st.oppFlying ? 1 - st.oppTimer / 0.35 : 0;
  X.strokeStyle = '#cbd5e1';
  X.lineWidth = 3;
  X.beginPath();
  X.moveTo(5, -38);
  X.lineTo(26 + oppSwing * 22, -18 + oppSwing * 8);
  X.stroke();
  
  X.restore();

  // Draw opponent ball
  const sh = Math.max(0.15, 1 - st.oppZ / 180);
  X.fillStyle = `rgba(0,0,0,${sh * 0.35})`;
  X.beginPath();
  X.ellipse(st.oppX - st.camX + st.oppZ * 0.08, st.oppY - st.camY + 5, 7 + st.oppZ * 0.02, 3.2, 0, 0, Math.PI * 2);
  X.fill();

  const size = Math.max(4, 8 - st.oppZ * 0.018);
  X.save();
  X.translate(st.oppX - st.camX, st.oppY - st.camY - st.oppZ);
  X.rotate(st.oppSpin);
  X.fillStyle = '#ffaaaa';
  X.beginPath(); X.arc(0, 0, size, 0, Math.PI * 2); X.fill();
  X.strokeStyle = '#aa0000';
  X.lineWidth = 1;
  X.stroke();
  X.restore();
}

function drawBall() {
  const sh = Math.max(0.15, 1 - st.ballZ / 180);
  X.fillStyle = `rgba(0,0,0,${sh * 0.35})`;
  X.beginPath();
  X.ellipse(st.ballX - st.camX + st.ballZ * 0.08, st.ballY - st.camY + 5, 7 + st.ballZ * 0.02, 3.2, 0, 0, Math.PI * 2);
  X.fill();

  const size = Math.max(4, 8 - st.ballZ * 0.018);
  X.save();
  X.translate(st.ballX - st.camX, st.ballY - st.camY - st.ballZ);
  X.rotate(st.ballSpin);
  X.fillStyle = '#fff';
  X.beginPath(); X.arc(0, 0, size, 0, Math.PI * 2); X.fill();
  X.strokeStyle = '#d8dee9';
  X.lineWidth = 1;
  X.stroke();
  X.fillStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI * 0.5;
    X.beginPath();
    X.arc(Math.cos(a) * size * 0.45, Math.sin(a) * size * 0.45, size * 0.16, 0, Math.PI * 2);
    X.fill();
  }
  X.restore();
}

function drawHUD() {
  const sponsor = getCurrentSponsor();
  const holePar = getHolePar();
  rect(0, 0, W, 54, 'rgba(0,0,0,0.82)');
  rect(0, 54, W, 2, 'rgba(255,215,0,0.35)');

  // GP-10: Display active Pivot Identity as the player label, or fallback to game title
  let playerLabel = 'SKYDISORDER';
  let titleColor = COL.yel;
  if (st.pivotHistory && st.pivotHistory.length > 0) {
    const lastPivotId = st.pivotHistory[st.pivotHistory.length - 1].id;
    const opt = PIVOT_OPTIONS.find(o => o.id === lastPivotId);
    if (opt) {
      playerLabel = opt.name.toUpperCase();
      titleColor = COL.gold; // Slightly different color for active pivots
    }
  }
  
  // Left-aligned title so it doesn't overlap the money if the identity name is long
  txt(playerLabel, 12, 18, playerLabel.length > 15 ? 7 : 9, titleColor, true, 'left');

  txt(`$${Math.max(0, Math.floor(st.money)).toLocaleString()}`, 208, 38, 8, st.money > 1200 ? COL.grn : st.money > 400 ? COL.ora : COL.red, true);
  txt(FUNDING_ROUNDS[st.funding], 210, 16, 6, COL.gold, false);
  txt(`${Math.round(st.equity)}%`, 304, 18, 6, st.equity > 50 ? COL.grn : st.equity > 25 ? COL.ora : COL.red, false);
  txt(`${st.score.toLocaleString()} pts`, 530, 18, 8, COL.pink, true);
  rect(W - 120, 6, 113, 40, 'rgba(74,25,66,0.95)', 4, COL.gold, 1);
  txt(`W${st.currentWorld}`, W - 86, 18, 9, COL.cyan, true);
  txt(`H ${st.holeInWorld}/${getWorld().holes}`, W - 86, 36, 6, COL.gold, false);
  txt(`PAR ${holePar}`, W - 33, 27, 6, COL.yel, false);

  txt(`Strokes: ${st.strikes}  |  Opp: ${st.oppFinished ? st.oppFinalStrokes : st.oppStrokes}`, 432, 38, 7, COL.white, true);
  if (st.streak > 0) txt(`${st.streak}🔥`, 540, 38, 7, COL.ora, true);

  rect(0, H - 48, W, 48, 'rgba(0,0,0,0.84)');
  rect(0, H - 48, W, 2, 'rgba(255,215,0,0.25)');
  txt(`${sponsor.icon} SPONSORED BY: ${sponsor.name}`, W / 2, H - 34, 6, getRarityColor(sponsor.rarity), true);
  txt(`"${sponsor.desc}"`, W / 2, H - 18, 5, '#9aa4af', false);
  txt(getBottomHudLine(), W / 2, H - 6, 4, COL.gold, false);

  rect(0, 56, W, 18, 'rgba(0,0,0,0.58)');
  const runwayPct = clamp(st.runway / 24, 0, 1);
  rect(0, 56, W * runwayPct, 18, runwayPct > 0.5 ? 'rgba(74,222,128,0.15)' : runwayPct > 0.25 ? 'rgba(255,235,59,0.15)' : 'rgba(255,68,68,0.15)');
  txt(`🔥 Burn $${st.burnRate}/hole`, 122, 65, 6, runwayPct > 0.5 ? COL.grn : runwayPct > 0.25 ? COL.yel : COL.red, false);
  txt(`⏱️ Runway ${st.runway}`, 305, 65, 6, runwayPct > 0.5 ? COL.grn : runwayPct > 0.25 ? COL.yel : COL.red, false);
  txt(`📈 Val ${(st.valuation / 1000).toFixed(0)}K`, 503, 65, 6, COL.gold, false);
  txt(`🌬 ${st.windX >= 0 ? '→' : '←'} ${Math.abs(st.windX).toFixed(1)}  ${st.club}`, 654, 65, 6, COL.cyan, false);
  if (st.ventureDebt?.active) {
    const debtText = `🏦 Debt $${st.ventureDebt.principal} @ ${(st.ventureDebt.rate * 100).toFixed(0)}% • Due Q${st.ventureDebt.dueQuarter}`;
    txt(debtText, W / 2, 80, 5, COL.ora, false);
  }

  rect(12, 84, 132, 94, 'rgba(8,12,18,0.78)', 8, COL.cyan, 1);
  txt('CONTROLS', 78, 96, 6, COL.cyan, false);
  txt('CLICK / TAP', 78, 116, 5, COL.yel, false);
  txt('1 DRIVER', 78, 136, 5, st.club === 'Driver' ? COL.gold : '#b8c2cc', false);
  txt('2 IRON', 78, 152, 5, st.club === 'Iron' ? COL.gold : '#b8c2cc', false);
  txt('3 PUTTER', 78, 168, 5, st.club === 'Putter' ? COL.gold : '#b8c2cc', false);

  drawButton(12, 186, 132, 28, '⏸️ PAUSE (ESC)', false, '#666');

  // CS-6: crisis debuff strip — shown only when at least one faction is in Blood Feud
  drawCrisisDebuffHUD();
}

function drawMeters() {
  if (st.swingPhase === 'ready' && !st.ballFlying) {
    const pulse = Math.sin(st.time * 6) * 0.1 + 1.0;
    X.save();
    X.translate(W / 2, H / 2 + 100);
    X.scale(pulse, pulse);
    txt('CLICK TO START SWING', 0, 0, 10, COL.gold, true);
    X.restore();
  }
  if (st.swingPhase === 'power') {
    const mx = 46, my = 112, mw = 34, mh = 210;
    panel(mx - 12, my - 12, mw + 24, mh + 54, '⚡ POWER');
    rect(mx, my + 26, mw, mh - 26, '#111');
    const g = X.createLinearGradient(0, my + 26, 0, my + mh);
    g.addColorStop(0, '#ff1744'); g.addColorStop(0.25, '#ff9800'); g.addColorStop(0.55, COL.yel); g.addColorStop(0.8, COL.grn); g.addColorStop(1, COL.cyan);
    X.fillStyle = g;
    const fill = (mh - 26) * (st.power / 100);
    X.fillRect(mx + 3, my + mh - fill, mw - 6, fill);
    const iy = my + mh - fill;
    X.fillStyle = '#fff';
    X.beginPath(); X.moveTo(mx + mw, iy); X.lineTo(mx + mw + 12, iy - 6); X.lineTo(mx + mw + 12, iy + 6); X.closePath(); X.fill();
    txt(`${Math.round(st.power)}%`, mx + mw / 2, my + mh + 22, 7, COL.yel, true);
  }
  if (st.swingPhase === 'accuracy') {
    const mx = W / 2 - 112, my = 420, mw = 224, mh = 28;
    panel(mx - 10, my - 10, mw + 20, mh + 48, '🎯 ACCURACY');
    rect(mx, my + 24, mw, mh - 2, '#111');
    const sweetPct = st.powerups.find(p => p.id === 'accuracy' && p.owned) ? 0.3 : 0.2;
    const sweetW = mw * sweetPct;
    rect(mx + mw / 2 - sweetW / 2, my + 24, sweetW, mh - 2, 'rgba(74,222,128,0.28)', 3);
    for (let i = 0; i <= 10; i++) rect(mx + i * (mw / 10), my + 24, 1, mh - 2, 'rgba(255,255,255,0.08)');
    const ix = mx + mw * (st.acc / 100);
    rect(ix - 3, my + 18, 6, mh + 8, COL.yel, 2);
    txt(`${Math.round(st.acc)}%`, mx + mw / 2, my + mh + 32, 7, COL.cyan, true);
  }
}

function drawMiniWindow(win, title, mini) {
  const skin = getMiniWindowSkin(mini);
  const scale = 1 + Math.sin(st.time * 8) * 0.002;
  X.save();
  X.translate(win.x + win.w / 2, win.y + win.h / 2);
  X.scale(scale, scale);
  X.translate(-(win.x + win.w / 2), -(win.y + win.h / 2));
  rect(win.x + 6, win.y + 6, win.w, win.h, 'rgba(0,0,0,0.45)', 10);
  rect(win.x - 6, win.y - 6, win.w + 12, win.h + 26, skin.shell, 10, skin.border, 2);
  rect(win.x, win.y, win.w, win.h, skin.fill, 6);
  mini.render(X, win.x, win.y, win.w, win.h);
  X.save();
  X.globalAlpha = 0.08;
  for (let sy = win.y; sy < win.y + win.h; sy += 2) rect(win.x, sy, win.w, 1, '#000');
  X.restore();
  const rg = X.createRadialGradient(win.x + win.w / 2, win.y + win.h / 2, win.w * 0.2, win.x + win.w / 2, win.y + win.h / 2, win.w * 0.75);
  rg.addColorStop(0, skin.glow);
  rg.addColorStop(1, skin.vignette);
  X.fillStyle = rg;
  X.fillRect(win.x, win.y, win.w, win.h);
  rect(win.x - 2, win.y + win.h + 2, win.w + 4, 18, skin.footer, 4);
  txt(title, win.x + win.w / 2, win.y + win.h + 12, 7, skin.label, false);
  X.restore();
}

function drawPlaying(dim = false) {
  drawBackground(st.camX, st.camY);
  drawOpponent();
  drawGolfer();
  drawBall();
  drawHoleFlag();
  if (dim) rect(0, 0, W, H, 'rgba(0,0,0,0.32)');
  drawHUD();
  drawMeters();
  drawTeamMiniHud();

  rect(W - 182, 84, 170, 138, 'rgba(4,10,16,0.72)', 8, COL.pur, 1);
  txt(`Q${st.quarter}`, W - 152, 98, 7, COL.gold, false, 'left');
  txt(`REP ${Math.round(st.reputation)}`, W - 96, 98, 5, COL.cyan, false, 'left');
  txt(`HYPE ${Math.round(st.hype)}`, W - 96, 114, 5, COL.pink, false, 'left');
  txt(`COMP ${Math.round(st.compliance)}`, W - 96, 130, 5, COL.grn, false, 'left');
  txt(`AUDIT ${Math.round(st.auditRisk)}`, W - 96, 146, 5, st.auditRisk < 35 ? COL.grn : st.auditRisk < 65 ? COL.ora : COL.red, false, 'left');
  rect(W - 172, 160, 138, 8, '#222', 4);
  rect(W - 172, 160, 138 * (st.quarterProgress / st.quarterGoal), 8, COL.gold, 4);
  txt(`Quarter ${st.quarterProgress}/${st.quarterGoal}`, W - 103, 178, 5, '#cbd5e1', false);
  const initiative = st.activeInitiatives[0];
  txt(initiative ? initiative.title.slice(0, 20) : 'No live initiative', W - 103, 198, 4, initiative ? COL.yel : '#7c8793', false);
  txt(initiative ? `${initiative.duration} holes left` : 'Pick one from strategy', W - 103, 212, 4, '#8ea2b8', false);

  const world = getWorld();
  for (let i = 0; i < Math.min(6, st.sponsors.length); i++) {
    const sp = st.sponsors[i];
    const ox = 86 + i * 84;
    const bounce = Math.sin(st.time * 3 + i * 0.6) * 3;
    X.fillStyle = getRarityColor(sp.rarity);
    X.beginPath(); X.arc(ox, 160 + bounce, 10, 0, Math.PI * 2); X.fill();
    txt(sp.icon, ox, 160 + bounce, 12, '#111', false);
  }
  for (let i = 0; i < Math.min(3, st.competitors.length); i++) {
    const cp = st.competitors[i];
    const ox = 665;
    const oy = 210 + i * 38;
    rect(ox - 28, oy + 12, 56, 6, '#333', 3);
    rect(ox - 28, oy + 12, 56 * (cp.threat / 100), 6, cp.threat > 60 ? COL.red : cp.threat > 30 ? COL.ora : COL.grn, 3);
    txt(cp.icon, ox, oy, 12, COL.white, false);
  }

  if (st.boardOpen) {
    rect(0, 0, W, H, 'rgba(0,0,0,0.72)');
    panel(W / 2 - 200, H / 2 - 90, 400, 180, '🏛️ BOARD MEETING');
    
    // Attempt to extract speaker name from st.boardMessage or st.boardroom_v2 logic
    let speaker = 'Board Member';
    if (st.boardMessage.includes(':')) {
      speaker = st.boardMessage.split(':')[0].trim();
    }
    
    const speakerPort = getPortrait(speaker);
    if (speakerPort.complete && speakerPort.naturalWidth) {
      rect(W / 2 - 190, H / 2 - 55, 60, 60, 'rgba(0,0,0,0.5)', 4, COL.gold, 1);
      X.drawImage(speakerPort, W / 2 - 185, H / 2 - 50, 50, 50);
    }

    wrapLines(st.boardMessage, speakerPort.complete ? 28 : 34).forEach((line, idx) => {
      const tx = speakerPort.complete ? W / 2 + 30 : W / 2;
      txt(line, tx, H / 2 - 30 + idx * 18, 7, COL.yel, false);
    });

    const impactText = st.boardImpact === 'burn' ? 'Burn rate +$120' : 'Equity -2%';
    txt(impactText, W / 2, H / 2 + 36, 7, st.boardImpact === 'burn' ? COL.ora : COL.red, false);
    drawButton(W / 2 - 60, H / 2 + 58, 120, 30, 'ACKNOWLEDGE', true, COL.red, true);
  }
}

// ── END CS-7 CEREMONY ────────────────────────────────────────────────────────
function drawPregate() {
  drawPlaying(true);
  rect(0, 0, W, H, 'rgba(0,0,0,0.25)');
  if (st.pregateMini) {
    drawMiniWindow(st.pregateWindow, miniDisplayLabel(st.pregateMini, 'PREGATE'), st.pregateMini); // GP-8-EXT / FINAL: ★ cue on reskins
    const sec = Math.ceil(st.pregateTimer);
    const varIdx = st.pregateMini._timerVariantIdx || 0;
    const timerText = TIMER_VARIATIONS[varIdx % TIMER_VARIATIONS.length].replace('{X}', sec);
    const timerColor = sec <= 5 ? COL.red : sec <= 10 ? COL.ora : COL.cyan;
    txt(timerText, W / 2, 74, 7, timerColor, true);
    // Announcer quip subtitle (fades out after 3 seconds elapsed)
    const elapsed = (st.pregateMini._startedAt ? (performance.now() - st.pregateMini._startedAt) / 1000 : 99);
    if (st.pregateMini._announcer && elapsed < 4) {
      X.globalAlpha = clamp(1 - (elapsed - 2.5) / 1.5, 0, 1);
      txt(st.pregateMini._announcer, W / 2, 88, 5, COL.gold, false);
      X.globalAlpha = 1;
    }
    drawButton(W / 2 - 70, st.pregateWindow.y + st.pregateWindow.h + 34, 140, 26, 'LOCK IN', true, COL.grn, true);
  }
}

function drawChaos() {
  drawPlaying(true);
  rect(0, 0, W, H, 'rgba(0,0,0,0.12)');
  if (st.chaosMini) {
    drawMiniWindow(st.chaosWindow, miniDisplayLabel(st.chaosMini, 'CHAOS'), st.chaosMini); // GP-8-EXT / FINAL: ★ cue on reskins
    const sec = Math.ceil(st.chaosTimer);
    const varIdx = st.chaosMini._timerVariantIdx || 0;
    const timerText = TIMER_VARIATIONS[varIdx % TIMER_VARIATIONS.length].replace('{X}', sec);
    const timerColor = sec <= 3 ? COL.red : COL.ora;
    txt(timerText, W / 2, 166, 7, timerColor, true);
  }
}

function updateRun(dt) {
  const world = getWorld();
  if (st.boardOpen) return;

  if (st.pregateActive && st.pregateMini) {
    // Handle minigame timer update correctly with dt
    st.pregateTimer -= dt;
    st.pregateMini.update(dt);
    if (st.pregateMini.isDone() || st.pregateTimer <= 0) finishPregate(st.pregateMini.getPerformance());
    return;
  }

  // Phase 4: Procedural Bureaucracy — Frequency scales with world difficulty (CS-10)
  if (st.screen === 'playing' && !st.ballFlying && !st.boardOpen) {
    st.bureaucracyTimer = (st.bureaucracyTimer || 0) + dt;
    const worldScale = Math.max(0.6, 1.1 - (st.currentWorld - 1) * 0.07);
    const triggerThreshold = (25 + Math.random() * 25) * worldScale;
    if (st.bureaucracyTimer > triggerThreshold) {
      triggerBureaucracyEvent();
      st.bureaucracyTimer = 0;
    }
  }

  if (st.swingPhase === 'power') {
    st.power += st.dir * getMeterSpeed() * dt;
    if (st.power >= 100) { st.power = 100; st.dir = -1; }
    if (st.power <= 0) { st.power = 0; st.dir = 1; }
  }
  if (st.swingPhase === 'accuracy') {
    st.acc += st.dir * (getMeterSpeed() + 35) * dt;
    if (st.acc >= 100) { st.acc = 100; st.dir = -1; }
    if (st.acc <= 0) { st.acc = 0; st.dir = 1; }
  }
  if (st.swingPhase === 'swinging') {
    st.swingAnim += dt;
    if (st.swingAnim >= 0.34 && !st.ballFlying) applySwing();
  }

  if (st.ballFlying) {
    // JUICE — flight trail: sparkle particles plus the occasional drifting emoji
    if (Math.random() < dt * 22) {
      spawnParticle(st.ballX - st.camX, st.ballY - st.camY - st.ballZ, {
        vx: rand(-20, 20), vy: rand(-10, 26), maxLife: rand(0.3, 0.6),
        size: rand(1.5, 3), color: 'rgba(255,255,255,0.85)', gravity: 40, world: false
      });
    }
    if (Math.random() < dt * 1.4) {
      addPopup(pickRandom(['💸', '🪶', '📈', '🦞', '☁️']), st.ballX - st.camX + rand(-10, 10), st.ballY - st.camY - st.ballZ - 14, COL.white, 10, 1.6);
    }
    st.ballSpin += (Math.abs(st.ballVX) + Math.abs(st.ballVY) + Math.abs(st.ballVZ)) * dt * 0.08;
    st.ballX += st.ballVX * dt * 60;
    st.ballY += st.ballVY * dt * 60;
    st.ballZ += st.ballVZ * dt * 60;
    st.ballVZ -= 14.5 * dt * 60 * 0.06;
    st.ballVX *= 0.998;
    st.ballVY *= 0.996;
    st.ballVY += st.windX * dt * 0.5;

    if (st.chaosActive && st.chaosMini) {
      st.chaosTimer -= dt;
      st.chaosMini.update(dt);
      if (st.chaosTimer <= 0 || st.chaosMini.isDone()) endChaos();
    }

    if (st.ballZ <= 0 && st.ballVZ < 0) landBall();
    if (st.ballX > W + 30 || st.ballX < -30 || st.ballY > H + 30 || st.ballY < 120) landBall();
  }

  // Camera tracking - focus on player during swing prep, then track both/leader
  let followX, followY;
  if (st.swingPhase !== 'flying' && !st.ballFlying) {
    followX = st.ballX;
    followY = st.ballY;
  } else {
    // If both balls are out, track the one furthest right (closest to hole)
    followX = st.oppFinished ? st.ballX : Math.max(st.ballX, st.oppX);
    followY = st.oppFinished ? st.ballY : (st.ballY + st.oppY) * 0.5;
  }

  const targetCamX = Math.max(0, followX - 220) * 0.72;
  const targetCamY = clamp((followY - 320) * 0.5, -100, 100);
  
  st.camX += (targetCamX - st.camX) * dt * 3.5;
  st.camY += (targetCamY - st.camY) * dt * 3.5;

  if (st.chaosActive) {
    st.shake = Math.max(st.shake, 1.8); // Constant low-level buzz during chaos
  }

  // Opponent AI
  if (st.oppFlying) {
    st.oppSpin += (Math.abs(st.oppVX) + Math.abs(st.oppVY) + Math.abs(st.oppVZ)) * dt * 0.08;
    st.oppX += st.oppVX * dt * 60;
    st.oppY += st.oppVY * dt * 60;
    st.oppZ += st.oppVZ * dt * 60;
    st.oppVZ -= 14.5 * dt * 60 * 0.06;
    st.oppVX *= 0.998;
    st.oppVY *= 0.996;
    st.oppVY += st.windX * dt * 0.5;

    if (st.oppZ <= 0 && st.oppVZ < 0) landOpponent();
    if (st.oppX > W + 30 || st.oppX < -30 || st.oppY > H + 30 || st.oppY < 120) landOpponent();
  } else if (!st.oppFinished && !st.boardOpen && !st.pregateActive && !st.chaosActive && st.swingPhase !== 'flying') {
    st.oppTimer -= dt;
    if (st.oppTimer <= 0) {
      applyOpponentSwing();
    }
  }

  if (st.money <= 0 || st.runway <= 0 || st.equity <= 0 || (st.oppFinished && st.strikes > st.oppFinalStrokes)) {
    if (st.runActive) {
      if (st.oppFinished && st.strikes > st.oppFinalStrokes) {
        endRun('Opponent beat you in fewer strokes!');
      } else {
        endRun();
      }
    }
  }

  if (st.totalHolesCleared > 0 && st.totalHolesCleared % 3 === 0 && st.totalHolesCleared % 9 === 0 && Math.random() < 0.35) {
    st.caddy = CADDIES[Math.floor(Math.random() * CADDIES.length)];
  }

  st.autosaveTimer += dt;
  if (st.autosaveTimer >= 0.75) {
    saveRun();
    st.autosaveTimer = 0;
  }
}

function clickPlaying(mx, my) {
  // CS-6: Ledger overlay intercepts all clicks while open
  if (st.ledgerOverlayOpen) { clickLedger(mx, my); return; }

  if (st.boardOpen) {
    if (mx > W / 2 - 60 && mx < W / 2 + 60 && my > H / 2 + 58 && my < H / 2 + 88) {
      st.boardOpen = false;
      playClick();
    }
    return;
  }

  if (mx > 12 && mx < 144 && my > 186 && my < 214) {
    pauseGame();
    playClick();
    return;
  }

  if (my > 84 && my < 178 && mx > 12 && mx < 144) {
    if (my < 144) st.club = 'Driver';
    else if (my < 160) st.club = 'Iron';
    else st.club = 'Putter';
    playClick();
    saveRun();
    return;
  }

  if (st.swingPhase === 'ready' && !st.ballFlying) startPregate();
  else if (st.swingPhase === 'power') { st.swingPhase = 'accuracy'; st.dir = 1; playClick(); }
  else if (st.swingPhase === 'accuracy') { st.swingPhase = 'swinging'; st.swingAnim = 0; playClick(); }
}

function clickPregate(mx, my) {
  const win = st.pregateWindow;
  if (mx > W / 2 - 70 && mx < W / 2 + 70 && my > win.y + win.h + 34 && my < win.y + win.h + 60) {
    finishPregate(st.pregateMini ? st.pregateMini.getPerformance() : 50);
    playClick();
    return;
  }
  forwardMiniMouse(st.pregateMini, 'click', mx, my, win);
}

function clickChaos(mx, my) {
  const win = st.chaosWindow;
  forwardMiniMouse(st.chaosMini, 'click', mx, my, win);
}

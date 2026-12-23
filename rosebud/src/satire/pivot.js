// SkyDisorder — The pivot table.

// CS-3: PIVOT_OPTIONS — starter 4, expanded to 12 by Prompt 18 (GP-10).
// Each entry: { id, name, desc, effect(s), factionSwap? }
// effect applies stat changes; factionSwap (GP-10) applies standing changes.
// The effect functions here also call adjustStanding directly using frozen keys.
const PIVOT_OPTIONS = [
  {
    id: 'lean',
    name: 'The Lean Startup',
    desc: 'Cut burn, cut hype, cut everything. The numbers will thank you. The team will not.',
    effect: s => {
      s.burnRate = Math.max(120, s.burnRate - 100);
      s.hype = clamp(s.hype - 20, 0, 100);
      s.compliance = clamp(s.compliance + 10, 0, 100);
      adjustStanding('NativeHollows', 8);      // locals respect the restraint
      adjustStanding('CursorSpectacles', -6);  // hype crowd moves on
    }
  },
  {
    id: 'blitz',
    name: 'Blitzscaling',
    desc: 'Burn the house down for growth. Move fast, break things, invoice later.',
    effect: s => {
      s.burnRate += 200;
      s.hype = clamp(s.hype + 40, 0, 100);
      s.auditRisk = clamp(s.auditRisk + 20, 0, 100);
      adjustStanding('CursorSpectacles', 12);
      adjustStanding('NativeHollows', -8);
      adjustStanding('PredictiveCompliance', -5); // compliance notices the chaos
    }
  },
  {
    id: 'ethical',
    name: 'B-Corp Rebrand',
    desc: 'Pretend the soul is for sale. Spoiler: the press release costs more than the soul.',
    effect: s => {
      s.reputation = clamp(s.reputation + 30, 0, 100);
      s.money -= 500;
      s.hype = clamp(s.hype - 10, 0, 100);
      adjustStanding('NativeHollows', 15);
      adjustStanding('Vastcart', -5);           // Vastcart dislikes the optics
      adjustStanding('CommitteeUnnecessarySynergy', 4); // committee loves the copy
    }
  },
  {
    id: 'stealth',
    name: 'Permanent Stealth',
    desc: 'Silence is investable. Nobody can criticise what nobody can see.',
    effect: s => {
      s.hype = clamp(s.hype + 20, 0, 100);
      s.compliance = clamp(s.compliance - 20, 0, 100);
      s.auditRisk = clamp(s.auditRisk + 10, 0, 100);
      adjustStanding('MigratoryFounders', 10);
      adjustStanding('PredictiveCompliance', -8); // ministry hates the opacity
      adjustStanding('CoastalShadow', 5);          // contrarian baron approves
    }
  },
  {
    id: 'ai_wrapper',
    name: 'AI Wrapper',
    desc: 'Slap a UI on an LLM and call it synthetic consciousness. Fast, cheap, and entirely derivative.',
    effect: s => {
      s.hype = clamp(s.hype + 30, 0, 100);
      s.auditRisk = clamp(s.auditRisk + 15, 0, 100);
      adjustStanding('CursorSpectacles', 15);
      adjustStanding('PredictiveCompliance', -10);
    }
  },
  {
    id: 'crypto_revival',
    name: 'Web3 Re-Pivoter',
    desc: 'Return to the blockchain. The tokens are sad but the investors are still trapped in the discord.',
    effect: s => {
      s.money += 800;
      s.reputation = clamp(s.reputation - 20, 0, 100);
      s.burnRate += 50;
      adjustStanding('MigratoryFounders', 12);
      adjustStanding('NativeHollows', -15);
    }
  },
  {
    id: 'defense_tech',
    name: 'Dual-Use Defense Tech',
    desc: 'The drones are now "tactical spatial assets". The margins are patriotic.',
    effect: s => {
      s.burnRate += 100;
      s.compliance = clamp(s.compliance + 20, 0, 100);
      adjustStanding('MechanicalCrow', 15);
      adjustStanding('CoastalShadow', 10);
      adjustStanding('NativeHollows', -20);
    }
  },
  {
    id: 'fractional',
    name: 'Fractional Dirt',
    desc: 'Slice the unsliceable. Sell shards of a concept. Dirt is now a micro-asset.',
    effect: s => {
      s.equity = Math.max(0, s.equity - 5);
      s.money += 600;
      s.auditRisk = clamp(s.auditRisk + 10, 0, 100);
      adjustStanding('FarmableFractions', 18);
      adjustStanding('PredictiveCompliance', -5);
    }
  },
  {
    id: 'b2b_saas',
    name: 'Enterprise SaaS',
    desc: 'Boring, but it pays. The sales cycle will outlive you, but Vastcart might buy it.',
    effect: s => {
      s.hype = clamp(s.hype - 30, 0, 100);
      s.reputation = clamp(s.reputation + 15, 0, 100);
      s.burnRate = Math.max(50, s.burnRate - 20);
      adjustStanding('Vastcart', 15);
      adjustStanding('CursorSpectacles', -15);
    }
  },
  {
    id: 'wellness',
    name: 'Bespoke Wellness',
    desc: 'Pivot to optimization. The app now legally judges the user\'s sleep and assigns a moral score.',
    effect: s => {
      s.compliance = clamp(s.compliance - 10, 0, 100);
      s.hype = clamp(s.hype + 15, 0, 100);
      adjustStanding('AlgorithmicApprovals', 15);
      adjustStanding('NativeHollows', -10);
    }
  },
  {
    id: 'lifestyle',
    name: 'Lifestyle Cult',
    desc: 'Sell the vibe. The product is just merchandise for the newsletter.',
    effect: s => {
      s.reputation = clamp(s.reputation - 10, 0, 100);
      s.money += 400;
      s.hype = clamp(s.hype + 10, 0, 100);
      adjustStanding('MigratoryFounders', 15);
      adjustStanding('CommitteeUnnecessarySynergy', 8);
    }
  },
  {
    id: 'supply_chain',
    name: 'Logistics Pivot',
    desc: 'Stop pretending it\'s software. You just move boxes around. Lean into the meat-and-metal.',
    effect: s => {
      s.burnRate -= 50;
      s.auditRisk = clamp(s.auditRisk - 10, 0, 100);
      s.reputation = clamp(s.reputation + 10, 0, 100);
      adjustStanding('Forgeharvest', 20);
      adjustStanding('CoastalShadow', -10);
    }
  }
];

// CS-3: triggerPivotTable — records the source ('hotkey' or 'crisis') so
// drawPivot can show the correct context banner
function triggerPivotTable(source = 'hotkey') {
  st.pivotSource = source; // 'hotkey' | 'crisis'
  st.prevScreen = st.screen;
  st.screen = 'pivot';
  playClick();
}

// CS-3: canOpenOverlay — single gate for all overlay triggers.
// Blocks overlays during other overlays, minigames, pause, and game-over.
function canOpenOverlay() {
  // CS-6: also block when ledger overlay is open (it's not a screen change)
  if (st.ledgerOverlayOpen) return false;
  return !['pitch', 'review', 'pivot', 'bureaucracy', 'spoon_ceremony', 'pregate', 'chaos', 'paused', 'gameover'].includes(st.screen);
}

// CS-3: checkPivotCrisis — fires the pivot table once per crisis.
// A crisis is: any faction at or below COLLAPSE_THRESHOLD, OR 2+ consecutive losses.
// The latch prevents re-opening mid-crisis; it resets only when ALL collapsed
// factions recover above the threshold AND consecutive losses drop below 2.
function checkPivotCrisis() {
  if (st.pivotCrisisLatched) {
    // Unlatch only when the situation genuinely resolves
    const allRecovered = Object.values(st.ledger).every(v => v > COLLAPSE_THRESHOLD);
    if (allRecovered && st.consecutiveLosses < 2) {
      st.pivotCrisisLatched = false;
    }
    return; // still latched — do not re-open
  }

  const collapsedFaction = Object.entries(st.ledger).find(([, v]) => v <= COLLAPSE_THRESHOLD);
  const lossStreak = st.consecutiveLosses >= 2;

  if ((collapsedFaction || lossStreak) && canOpenOverlay()) {
    st.pivotCrisisLatched = true;

    // Build a specific crisis message
    let crisisMsg = '⚠ CRISIS DETECTED';
    if (collapsedFaction) {
      const fname = FACTIONS[collapsedFaction[0]]?.short || collapsedFaction[0];
      crisisMsg = `⚠ BLOOD FEUD: ${fname.toUpperCase()}`;
    } else if (lossStreak) {
      crisisMsg = '⚠ LOSING STREAK — PIVOT!';
    }

    addPopup(crisisMsg, W / 2, H / 2 - 60, COL.red, 13, 4.0);
    addPopup('The Pivot Table demands thy attention.', W / 2, H / 2 - 36, COL.ora, 7, 4.0);
    triggerPivotTable('crisis');
  }
}

// CS-3: onPivotResolved — single named exit point for the pivot overlay.
// id: the chosen PIVOT_OPTIONS id, or null for cancel / hotkey-close.
// CS-5 can hook additional standing logic here.
function onPivotResolved(id) {
  if (id) {
    const opt = PIVOT_OPTIONS.find(o => o.id === id);
    if (opt) {
      opt.effect(st);
      // Record pivot history for CS-8 save state
      if (!st.pivotHistory) st.pivotHistory = [];
      st.pivotHistory.push({ id: opt.id, hole: st.totalHolesCleared, source: st.pivotSource });
      st.pivotHistory = st.pivotHistory.slice(-20); // cap history length

      addPopup(`🔄 ${opt.name.toUpperCase()}`, W / 2, H / 2 - 30, COL.gold, 13, 3.5);
      logStory(`[Pivot] ${opt.name}: ${opt.desc}`);
      playSuccess();
    }
  } else {
    // Cancelled — if crisis-triggered, log but don't force another immediate open
    if (st.pivotSource === 'crisis') {
      logStory('[Pivot] Crisis deferred. Quillhaven notes this with interest.');
    }
    playClick();
  }

  st.pivotSource = null;
  st.screen = 'playing';

  // After a chosen pivot, re-check crisis (the pivot may have resolved it)
  if (id) checkPivotCrisis();

  saveRun();
}

function drawPivot() {
  rect(0, 0, W, H, 'rgba(5,20,30,0.96)');
  const isCrisis = st.pivotSource === 'crisis';
  panel(60, 44, W - 120, H - 88, `🔄 THE PIVOT TABLE${isCrisis ? ' — CRISIS' : ''}`);

  // Context banner: different flavour for crisis vs voluntary open
  if (isCrisis) {
    // Identify the collapsed faction(s) for the banner
    const collapsed = Object.entries(st.ledger)
      .filter(([, v]) => v <= COLLAPSE_THRESHOLD)
      .map(([k]) => FACTIONS[k]?.short || k);
    const lossStreak = st.consecutiveLosses >= 2;
    let bannerText = 'Thy current situation has been formally classified as a Crisis.';
    if (collapsed.length)  bannerText = `Blood Feud with: ${collapsed.join(', ')}. A pivot is required.`;
    else if (lossStreak)   bannerText = `${st.consecutiveLosses} consecutive losses. The Committee is concerned.`;
    rect(80, 78, W - 160, 24, 'rgba(180,0,0,0.35)', 4, COL.red, 1);
    txt(bannerText, W / 2, 90, 5, COL.red, false);
  } else {
    txt('Voluntarily reconsidering thy direction. Very strategic. Very deliberate.', W / 2, 90, 5, COL.cyan, false);
  }

  // Option cards — up to 2 columns × n rows
  const cols = 2;
  const cardW = 290, cardH = 98, gapX = 20, gapY = 12;
  const gridW = cols * cardW + (cols - 1) * gapX;
  const gridX = (W - gridW) / 2;
  const gridY = 112;

  PIVOT_OPTIONS.forEach((o, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cx = gridX + col * (cardW + gapX);
    const cy = gridY + row * (cardH + gapY);
    const hovered = st.mouseX > cx && st.mouseX < cx + cardW &&
                    st.mouseY > cy && st.mouseY < cy + cardH;
    rect(cx, cy, cardW, cardH,
      hovered ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.45)',
      8, hovered ? COL.gold : COL.cyan, hovered ? 2 : 1);
    txt(o.name.toUpperCase(), cx + cardW / 2, cy + 20, 8, COL.yel, false);
    wrapLines(o.desc, 33).slice(0, 3).forEach((l, j) =>
      txt(l, cx + cardW / 2, cy + 42 + j * 17, 5, COL.white, false));
  });

  // Cancel / close button — labelled differently for crisis
  const cancelLabel = isCrisis ? 'DEFER CRISIS' : 'CANCEL  [ESC]';
  drawButton(W / 2 - 80, H - 58, 160, 30, cancelLabel, true, '#666');
  txt('P to close • ESC to cancel', W / 2, H - 20, 5, '#444', false);
}

function clickPivot(mx, my) {
  const cols = 2;
  const cardW = 290, cardH = 98, gapX = 20, gapY = 12;
  const gridW = cols * cardW + (cols - 1) * gapX;
  const gridX = (W - gridW) / 2;
  const gridY = 112;

  for (let i = 0; i < PIVOT_OPTIONS.length; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cx = gridX + col * (cardW + gapX);
    const cy = gridY + row * (cardH + gapY);
    if (mx > cx && mx < cx + cardW && my > cy && my < cy + cardH) {
      onPivotResolved(PIVOT_OPTIONS[i].id);
      return;
    }
  }

  // Cancel button
  if (my > H - 58 && my < H - 28) {
    onPivotResolved(null);
  }
}

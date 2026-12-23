// SkyDisorder — The finale: the shareholder roll call and the epilogue.

// ── FACTION CRISIS DEBUFFS ───────────────────────────────────────────────────
// computeCrisisDebuff() surveys all collapsed factions (≤ COLLAPSE_THRESHOLD)
// and returns a combined debuff applied to meter speed, swing power, aim, and burn.
// Per-faction debuffs when in Blood Feud:
//   Vastcart            → +20 meter speed  (retail empire withdraws pace-setting support)
//   Forgeharvest        → -15% power       (supply chain failures sap your reach)
//   MechanicalCrow      → +8° aim scatter  (drone jamming throws your aim off)
//   PredictiveCompliance→ +$60/hole burn   (Magistrate issues compliance fines)
//   AlgorithmicApprovals→ +10 meter speed  (all approvals denied — you're working blind)
//   NativeHollows       → +10° aim scatter (locals actively impede you)
//   CommitteeUnnecessarySynergy → -10% power (spoon revoked = morale collapse)
//   Any other collapsed → +5 meter speed each (ambient political static)
// Returns { meterSpeedPenalty, powerMultiplier, anglePenalty, burnPenalty }
const IPO_JUDGMENTS = {
  Vastcart: {
    patron: "Your volume was legendary. Bentonville has already named a wing of the Home Office after your runway.",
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
    patron: "Infinite potential achieved. You have transcended location and taxes. Aspen awaits.",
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

function drawIPO() {
  const world = WORLDS[7]; // IPO World background
  const g = X.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, world.sky[0]);
  g.addColorStop(1, world.sky[1]);
  X.fillStyle = g;
  X.fillRect(0, 0, W, H);

  // CRT Overlay effect
  X.fillStyle = 'rgba(0,0,0,0.4)';
  X.fillRect(0, 0, W, H);

  if (st.ipoIndex < st.ipoFactions.length) {
    const factionKey = st.ipoFactions[st.ipoIndex];
    const faction = FACTIONS[factionKey];
    const standing = st.ledger[factionKey] || 0;
    const grade = standing >= 60 ? 'patron' : (standing <= COLLAPSE_THRESHOLD ? 'feud' : 'neutral');
    const msg = IPO_JUDGMENTS[factionKey][grade];
    const portrait = getPortrait(factionKey);

    panel(W / 2 - 250, H / 2 - 180, 500, 360, "🏛️ SHAREHOLDER ROLL CALL");
    
    // Portrait
    X.fillStyle = 'black';
    X.fillRect(W / 2 - 60, H / 2 - 130, 120, 120);
    drawSprite(portrait, W / 2 - 60, H / 2 - 130, 120, 120);
    rect(W / 2 - 60, H / 2 - 130, 120, 120, 'transparent', 2, COL.cyan, 2);

    // Faction Name & Standing
    txt(faction.name.toUpperCase(), W / 2, H / 2 + 10, 8, COL.gold, true);
    txt(`STANDING: ${standing.toFixed(0)} (${grade.toUpperCase()})`, W / 2, H / 2 + 30, 7, standing >= 0 ? COL.grn : COL.red, true);

    // Judgment Message
    const lines = wrapLines(msg, 50);
    lines.forEach((l, i) => txt(l, W / 2, H / 2 + 60 + i * 20, 7, COL.white, false));

    txt("CLICK TO ADVANCE", W / 2, H / 2 + 150, 6, COL.dim, true);
  } else {
    // Final Summary / Post-Game Statistics Dashboard
    panel(W / 2 - 320, H / 2 - 220, 640, 440, "📈 IPO STRATEGIC DASHBOARD");
    
    const totalWealth = st.wealth + st.money;
    const patrons = Object.entries(st.ledger).filter(([k,v]) => v >= 60);
    const feuds = Object.entries(st.ledger).filter(([k,v]) => v <= COLLAPSE_THRESHOLD);

    let rank = "FAILED EXIT";
    let rankCol = COL.red;
    if (patrons.length >= 8) { rank = "UNICORN ASCENDANT"; rankCol = COL.gold; }
    else if (patrons.length >= 5) { rank = "STRATEGIC ACQUISITION"; rankCol = COL.cyan; }
    else if (feuds.length < 3) { rank = "LIFESTYLE BUSINESS"; rankCol = COL.grn; }
    else if (feuds.length >= 6) { rank = "CRIMINAL INVESTIGATION"; rankCol = COL.ora; }

    // Rank Header
    txt("IPO FINAL VALUATION:", W / 2, H / 2 - 180, 8, COL.dim, true);
    txt(`$${(totalWealth * 1.5).toFixed(0)}`, W / 2, H / 2 - 150, 22, rankCol, true);
    txt(`MARKET STATUS: ${rank}`, W / 2, H / 2 - 120, 10, COL.white, true);

    // Grid Layout for Stats
    const colLeft = W / 2 - 280;
    const colRight = W / 2 + 30;
    const rowY = H / 2 - 80;

    // LEFT COLUMN: Faction Sentiment
    X.fillStyle = 'rgba(0,0,0,0.3)';
    rect(colLeft, rowY, 250, 240, 'rgba(0,0,0,0.4)', 6, COL.dim, 1);
    txt("FACTION SENTIMENT", colLeft + 125, rowY + 20, 7, COL.gold, true);
    
    // Sort all factions by standing
    const sortedFactions = Object.entries(st.ledger).sort((a,b) => b[1] - a[1]);
    sortedFactions.slice(0, 4).forEach((f, i) => {
      const fname = FACTIONS[f[0]].short;
      txt(`${fname}:`, colLeft + 20, rowY + 50 + i * 25, 6, COL.white, false, 'left');
      txt(`${f[1].toFixed(0)}`, colLeft + 230, rowY + 50 + i * 25, 6, f[1] >= 60 ? COL.grn : COL.white, false, 'right');
    });
    txt("...", colLeft + 125, rowY + 150, 6, COL.dim, true);
    sortedFactions.slice(-2).forEach((f, i) => {
      const fname = FACTIONS[f[0]].short;
      txt(`${fname}:`, colLeft + 20, rowY + 175 + i * 25, 6, COL.red, false, 'left');
      txt(`${f[1].toFixed(0)}`, colLeft + 230, rowY + 175 + i * 25, 6, COL.red, false, 'right');
    });

    // RIGHT COLUMN: Corporate Metrics
    rect(colRight, rowY, 250, 240, 'rgba(0,0,0,0.4)', 6, COL.dim, 1);
    txt("CORPORATE PERFORMANCE", colRight + 125, rowY + 20, 7, COL.gold, true);

    const stats = [
      { l: "Total Strokes", v: st.totalStrokes },
      { l: "Avg Strokes/Hole", v: (st.totalStrokes / Math.max(1, st.totalHolesCleared)).toFixed(2) },
      { l: "Total Revenue", v: `$${st.totalMoneyEarned}` },
      { l: "Total Hype Built", v: `+${st.totalScoreEarned}` },
      { l: "Vesting Periods", v: st.quarter },
      { l: "Holes Cleared", v: st.totalHolesCleared }
    ];

    stats.forEach((s, i) => {
      txt(s.l + ":", colRight + 20, rowY + 50 + i * 30, 6, COL.dim, false, 'left');
      txt(s.v, colRight + 230, rowY + 50 + i * 30, 6, COL.white, false, 'right');
    });

    txt("THE QUILLHAVEN SAGA CONCLUDES.", W / 2, H - 70, 7, COL.dim, true);
    drawButton(W / 2 - 100, H - 55, 200, 32, "EXIT SIMULATION", true, COL.cyan, true);
  }
}

function clickIPO() {
  if (st.ipoIndex < st.ipoFactions.length) {
    st.ipoIndex++;
    playClick();
  } else {
    st.ipoComplete = true;
    st.gameOverCeremony = computeCeremony();
    st.ceremonyPhase = 0;
    clearRun();
    st.screen = SCREEN.EPILOGUE;
    playSuccess();
  }
}

function drawProjectEpilogue() {
  const c = st.gameOverCeremony || buildPreviewCeremony();
  const ep = c?.epilogue;
  rect(0, 0, W, H, 'rgba(4,8,12,0.98)');
  panel(40, 20, W - 80, H - 40, '📘 PROJECT EPILOGUE');

  txt('THE FINAL PROJECT SUMMARY', W / 2, 58, 10, COL.gold, true);
  const headlineLines = wrapLines(ep?.headline || 'The deck is closed. The numbers remain.', 52).slice(0, 2);
  headlineLines.forEach((line, i) => txt(line, W / 2, 80 + i * 12, 5.5, '#d6c79a', false));

  rect(64, 112, 278, 334, 'rgba(0,0,0,0.35)', 8, 'rgba(79,195,247,0.35)', 1);
  txt('RUN STATISTICS', 203, 132, 7, COL.cyan, true);
  const stats = ep?.stats || [];
  stats.forEach((row, i) => {
    const y = 156 + i * 22;
    txt(row.label, 82, y, 5, '#9fb0bf', false, 'left');
    txt(row.value, 324, y, 5.4, COL.white, false, 'right');
  });

  rect(360, 112, 326, 334, 'rgba(0,0,0,0.35)', 8, 'rgba(255,215,0,0.35)', 1);
  txt('ACHIEVEMENT MILESTONES', 523, 132, 7, COL.gold, true);

  const unlocked = ep?.milestones || [];
  if (unlocked.length) {
    unlocked.slice(0, 8).forEach((m, i) => {
      const y = 158 + i * 34;
      const labelLines = wrapLines(`🏅 ${m.label}`, 27).slice(0, 2);
      labelLines.forEach((line, j) => {
        txt(line, 378, y + j * 10, 5.1, '#ffe48a', false, 'left');
      });
      const descLines = wrapLines(m.desc, 34).slice(0, 2);
      descLines.forEach((line, j) => {
        txt(line, 396, y + 18 + j * 11, 4.2, '#d7dee7', false, 'left');
      });
    });
    if (unlocked.length > 8) {
      txt(`+ ${unlocked.length - 8} more filed in the municipal appendix`, 523, 430, 4.5, COL.dim, false);
    }
  } else {
    txt('No formal milestones were ratified.', 523, 186, 5.5, COL.dim, false);
    txt('Even so, the paperwork remains substantial.', 523, 204, 4.8, '#8a959f', false);
  }

  const identityText = `Identity Verdict: ${c?.identity?.title || 'Undetermined'}`;
  const identityLines = wrapLines(identityText, 54).slice(0, 2);
  identityLines.forEach((line, i) => txt(line, W / 2, 470 + i * 12, 5.5, c?.identity?.color || COL.ora, false));
  drawButton(W / 2 - 118, H - 56, 236, 32, 'RETURN TO MENU', true, COL.cyan, true);
}

function clickProjectEpilogue(mx, my) {
  if (mx > W / 2 - 118 && mx < W / 2 + 118 && my > H - 56 && my < H - 24) {
    st.gameOverCeremony = null;
    st.ceremonyPhase = 0;
    st.previewOverlay = null;
    transitionTo('menu');
    refreshMenuContinueState();
    playClick();
  }
}

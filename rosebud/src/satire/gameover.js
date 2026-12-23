// SkyDisorder — The end of a run, in three acts.

// ── CS-7: GAME OVER CEREMONY ─────────────────────────────────────────────────
// Three phases, each dismissed by click or key.
//   Phase 0 — Run stats (existing final report)
//   Phase 1 — Ledger summary: top/bottom faction, patrons, feuds
//   Phase 2 — Political identity verdict (full-screen reveal)
// After phase 2 the RETURN TO MENU button appears.
function drawGameOver() {
  const c = st.gameOverCeremony;
  drawBackground();
  rect(0, 0, W, H, 'rgba(0,0,0,0.88)');

  if (!c || st.ceremonyPhase === 0) {
    _drawGameOverPhase0();
  } else if (st.ceremonyPhase === 1) {
    _drawGameOverPhase1(c);
  } else {
    _drawGameOverPhase2(c);
  }
}

function _drawGameOverPhase0() {
  const isLiquidation = !!st.liquidationSummary;
  txt('💀', W / 2, 76 + Math.sin(st.time * 3) * 4, 30, COL.white, false);
  txt(isLiquidation ? 'LIQUIDATION WRIT' : 'GAME OVER', W / 2, 122, 20, isLiquidation ? COL.gold : COL.red, true);
  
  const reason = st.boardMessage
    ? st.boardMessage
    : (st.money <= 0 ? 'Bankrupt.' : st.runway <= 0 ? 'Out of runway.'
    : st.strikes >= st.maxStrikes ? 'Too many strikes.' : 'The board won.');
  txt(reason, W / 2, 148, 7, COL.ora, false);

  if (isLiquidation) {
    const l = st.liquidationSummary;
    rect(100, 164, W - 200, 80, 'rgba(60,35,0,0.45)', 8, COL.gold, 1);
    txt(l.flavor, W / 2, 184, 5, '#ffd7a1', false);
    txt(`DEBT RECOVERED: $${l.principal + l.interest}`, W / 2, 210, 6, COL.red, true);
    txt(`(Principal $${l.principal} + Interest $${l.interest})`, W / 2, 228, 4, COL.dim, false);
    
    panel(W / 2 - 188, 254, 376, 160, 'FINAL REPORT');
    const stats = [
      ['Score',    `${st.score.toLocaleString()}`],
      ['Cash',     `$0 (Seized)`],
      ['Equity',   `0% (Diluted)`],
      ['World',    `${st.currentWorld}`],
      ['Holes',    `${st.totalHolesCleared}`],
      ['Quarter',  `Q${st.quarter}`],
    ];
    stats.forEach((row, idx) => {
      txt(row[0], W / 2 - 118, 288 + idx * 21, 6, '#a8b4c0', false, 'left');
      txt(row[1], W / 2 + 118, 288 + idx * 21, 7, COL.yel, false, 'right');
    });
  } else {
    panel(W / 2 - 188, 168, 376, 226, 'FINAL REPORT');
    const stats = [
      ['Score',    `${st.score.toLocaleString()}`],
      ['Cash',     `$${Math.floor(st.money).toLocaleString()}`],
      ['Funding',  FUNDING_ROUNDS[st.funding]],
      ['World',    `${st.currentWorld}`],
      ['Holes',    `${st.totalHolesCleared}`],
      ['Equity',   `${Math.round(st.equity)}%`],
      ['Runway',   `${st.runway}`],
      ['Quarter',  `Q${st.quarter}`],
      ['Rep/Hype', `${Math.round(st.reputation)}/${Math.round(st.hype)}`],
    ];
    stats.forEach((row, idx) => {
      txt(row[0], W / 2 - 118, 206 + idx * 21, 6, '#a8b4c0', false, 'left');
      txt(row[1], W / 2 + 118, 206 + idx * 21, 7, COL.yel, false, 'right');
    });
  }

  const btnY = isLiquidation ? 430 : 410;
  if (st.gameOverCeremony) {
    drawButton(W / 2 - 110, btnY, 220, 32, 'SEE THE LEDGER  ▶', true, COL.cyan, true);
    txt('click or any key to continue', W / 2, btnY + 44, 5, '#444', false);
  } else {
    drawButton(W / 2 - 90, btnY + 10, 180, 32, 'RETURN TO MENU', true, COL.gold, true);
  }
}

function _drawGameOverPhase1(c) {
  txt('THE LEDGER SPEAKS', W / 2, 64, 14, '#c8a84b', true);
  txt('A FINAL ACCOUNTING OF THY POLITICAL STANDING', W / 2, 88, 5, '#8a6e2a', false);

  // Separator
  X.strokeStyle = 'rgba(200,168,75,0.4)';
  X.lineWidth = 1;
  X.beginPath(); X.moveTo(60, 100); X.lineTo(W - 60, 100); X.stroke();

  // Top / bottom faction highlight
  const hlY = 116;
  rect(W / 2 - 240, hlY, 222, 48, 'rgba(74,222,128,0.08)', 6, 'rgba(74,222,128,0.35)', 1);
  txt('HIGHEST STANDING', W / 2 - 129, hlY + 14, 5, COL.grn, false);
  txt(c.topFaction, W / 2 - 129, hlY + 32, 8, COL.grn, false);
  txt(`+${c.topVal}`, W / 2 - 56, hlY + 32, 6, COL.grn, false, 'right');

  rect(W / 2 + 18, hlY, 222, 48, 'rgba(255,68,68,0.08)', 6, 'rgba(255,68,68,0.35)', 1);
  txt('LOWEST STANDING', W / 2 + 129, hlY + 14, 5, COL.red, false);
  txt(c.bottomFaction, W / 2 + 129, hlY + 32, 8, COL.red, false);
  const botSign = c.bottomVal >= 0 ? '+' : '';
  txt(`${botSign}${c.bottomVal}`, W / 2 + 202, hlY + 32, 6, COL.red, false, 'right');

  // Patron list
  const pY = 184;
  txt('PATRONS  (standing ≥ +60)', W / 2, pY, 6, COL.gold, false);
  if (c.patrons.length) {
    const pLine = c.patrons.join('  ·  ');
    wrapLines(pLine, 58).slice(0, 2).forEach((l, i) =>
      txt(l, W / 2, pY + 18 + i * 16, 5.5, '#ffe066', false));
  } else {
    txt('None secured.', W / 2, pY + 18, 5.5, '#555', false);
  }

  // Blood Feud list
  const fY = pY + 58;
  txt('BLOOD FEUDS  (standing ≤ −60)', W / 2, fY, 6, COL.red, false);
  if (c.feuds.length) {
    const fLine = c.feuds.join('  ·  ');
    wrapLines(fLine, 58).slice(0, 2).forEach((l, i) =>
      txt(l, W / 2, fY + 18 + i * 16, 5.5, '#ff8888', false));
  } else {
    txt('None declared. Remarkable.', W / 2, fY + 18, 5.5, '#555', false);
  }

  // Mini ledger bars — compact version of the overlay (top 5 by absolute value)
  const barY = fY + 66;
  txt('FINAL STANDINGS', W / 2, barY, 6, '#888', false);
  const sorted = Object.entries(c.ledger).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 5);
  const BAR_TW = 280, BAR_TX = (W - BAR_TW) / 2, BAR_TH = 8;
  const MID = BAR_TX + BAR_TW / 2;
  sorted.forEach(([key, val], i) => {
    const f = FACTIONS[key];
    const ry = barY + 16 + i * 22;
    const sname = (f?.short || key).slice(0, 16);
    txt(sname, BAR_TX - 6, ry + 4, 4.5, '#a08060', false, 'right');
    rect(BAR_TX, ry, BAR_TW, BAR_TH, 'rgba(0,0,0,0.4)', 2);
    X.strokeStyle = 'rgba(200,168,75,0.2)';
    X.lineWidth = 1;
    X.beginPath(); X.moveTo(MID, ry - 1); X.lineTo(MID, ry + BAR_TH + 1); X.stroke();
    const filled = (clamp(val, -100, 100) / 100) * (BAR_TW / 2);
    if (filled > 0) {
      rect(MID, ry, filled, BAR_TH, '#4ade80', 1);
    } else if (filled < 0) {
      const neg = Math.abs(filled);
      rect(MID - neg, ry, neg, BAR_TH, val <= COLLAPSE_THRESHOLD ? '#ff2222' : '#ff6666', 1);
    }
    const vstr = (val >= 0 ? '+' : '') + Math.round(val);
    txt(vstr, BAR_TX + BAR_TW + 6, ry + 4, 4.5, val < 0 ? '#ff8888' : '#88ff88', false, 'left');
  });

  drawButton(W / 2 - 120, H - 58, 240, 32, 'SEE THY IDENTITY  ▶', true, '#c8a84b', true);
  txt('click or any key to continue', W / 2, H - 16, 5, '#444', false);
}

function _drawGameOverPhase2(c) {
  const id = c.identity;

  // Dramatic full-screen reveal
  // Background tint in identity colour
  X.save();
  X.globalAlpha = 0.12;
  X.fillStyle = id.color;
  X.fillRect(0, 0, W, H);
  X.globalAlpha = 1;
  X.restore();

  // Heraldic header
  txt('QUILLHAVEN HATH JUDGED THEE', W / 2, 52, 8, '#c8a84b', true);

  // Animated gold border pulse
  const pulse = 0.5 + 0.5 * Math.abs(Math.sin(st.time * 1.8));
  X.save();
  X.strokeStyle = `rgba(200,168,75,${0.3 + pulse * 0.4})`;
  X.lineWidth = 2;
  roundRectPath(X, 48, 70, W - 96, H - 130, 10);
  X.stroke();
  X.restore();

  // Identity title — large, colored
  const titleLines = wrapLines(id.title, 30);
  titleLines.forEach((l, i) => {
    txt(l, W / 2, 108 + i * 30, 16, id.color, true);
  });
  const titleBottom = 108 + titleLines.length * 30;

  // Separator
  X.strokeStyle = `rgba(200,168,75,0.5)`;
  X.lineWidth = 1;
  X.beginPath(); X.moveTo(90, titleBottom + 8); X.lineTo(W - 90, titleBottom + 8); X.stroke();

  // Identity description — wrapped archaic prose
  const descLines = wrapLines(id.desc, 54).slice(0, 5);
  descLines.forEach((l, i) =>
    txt(l, W / 2, titleBottom + 28 + i * 20, 6.5, '#d4c090', false));

  // Patron / feud footnote
  const noteY = titleBottom + 28 + descLines.length * 20 + 16;
  if (c.patrons.length) {
    txt(`Allied: ${c.patrons.join(', ')}`, W / 2, noteY, 5, COL.grn, false);
  }
  if (c.feuds.length) {
    txt(`Enemies: ${c.feuds.join(', ')}`, W / 2, noteY + (c.patrons.length ? 18 : 0), 5, COL.red, false);
  }

  // Return button
  drawButton(W / 2 - 100, H - 58, 200, 32, 'RETURN TO MENU', true, COL.gold, true);
  txt('thy fate is sealed', W / 2, H - 16, 5, '#444', false);
}

// CS-7: clickGameOver — advances ceremony phases; final phase returns to menu.
function clickGameOver(mx, my) {
  const c = st.gameOverCeremony;

  if (!c || st.ceremonyPhase === 0) {
    // Phase 0: "SEE THE LEDGER" button or anywhere advances to phase 1
    if (c) {
      st.ceremonyPhase = 1;
      playClick();
    } else {
      // No ceremony (edge case) — just return to menu
      if (mx > W / 2 - 90 && mx < W / 2 + 90 && my > 418 && my < 450) {
        transitionTo('menu'); refreshMenuContinueState(); playClick();
      }
    }
    return;
  }

  if (st.ceremonyPhase === 1) {
    st.ceremonyPhase = 2;
    playSuccess(); // identity reveal = triumph chord
    return;
  }

  // Phase 2: RETURN TO MENU button only in lower band
  if (my > H - 66) {
    transitionTo('menu');
    refreshMenuContinueState();
    playClick();
  }
}

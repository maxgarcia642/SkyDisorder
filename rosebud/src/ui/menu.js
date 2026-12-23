// SkyDisorder — The menu.

function drawMenu() {
  drawBackground();
  rect(0, 0, W, H, 'rgba(0,0,0,0.62)');
  const latestFootnote = getRelevantArchitectFootnote();
  const latestUnreadFootnote = getLatestUnreadArchitectFootnote();
  const hasUnreadFootnotes = hasUnreadArchitectFootnotes();
  const unreadCount = getUnreadArchitectFootnoteIds().length;
  const menuItems = getMenuItems();

  // Animated title glow
  const glowAlpha = 0.12 + Math.sin(st.time * 2) * 0.06;
  const glowRadius = 120 + Math.sin(st.time * 1.5) * 20;
  const glow = X.createRadialGradient(W / 2, 88, 10, W / 2, 88, glowRadius);
  glow.addColorStop(0, `rgba(255,215,0,${glowAlpha})`);
  glow.addColorStop(0.5, `rgba(255,150,0,${glowAlpha * 0.4})`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  X.fillStyle = glow;
  X.fillRect(W / 2 - glowRadius, 88 - glowRadius, glowRadius * 2, glowRadius * 2);

  const pulse = 1 + Math.sin(st.time * 3.2) * 0.04;
  X.save();
  X.translate(W / 2, 88);
  X.scale(pulse, pulse);
  txt('SKYDISORDER', 0, 0, 28, COL.yel, true);
  X.restore();
  txt('THE OZARK AMBITION CORRIDOR™ • FORCED REINVENTION v5.2', W / 2, 126, 6, COL.cyan, true); // HUMOR-SHARPEN — official satirical region name
  txt(DIALOGUE.titleAttract[0], W / 2, 144, 5, '#cbd5e1', false);
  txt(DIALOGUE.titleAttract[1], W / 2, 158, 4.25, '#9fb0c1', false);

  const marquee = DIALOGUE.marquee[Math.floor(st.time / 4) % DIALOGUE.marquee.length];
  rect(120, 162, W - 240, 22, 'rgba(0,0,0,0.55)', 5, 'rgba(255,255,255,0.08)', 1);
  txt(marquee, W / 2, 173, 5, COL.gold, false);

  rect(12, 192, 114, 110, 'rgba(5,10,18,0.72)', 8, COL.pur, 1);
  txt('EXEC', 69, 206, 6, COL.cyan, false);
  txt(`Q${st.quarter}`, 69, 228, 7, COL.gold, false);
  txt(`REP ${Math.round(st.reputation)}`, 69, 248, 5, COL.cyan, false);
  txt(`HYPE ${Math.round(st.hype)}`, 69, 264, 5, COL.pink, false);
  txt(`AUDIT ${Math.round(st.auditRisk)}`, 69, 280, 5, st.auditRisk < 35 ? COL.grn : st.auditRisk < 65 ? COL.ora : COL.red, false);

  // USER-PLAYTEST-FIX — panel narrowed and shifted left so the right button
  // column no longer collides with the Architect Desk card. 12 items = clean 2×6.
  const menuPanelX = 146;
  const menuPanelY = 194;
  const menuPanelW = 404;
  const menuPanelH = 16 + Math.ceil(menuItems.length / 2) * 40 + 8;
  const menuButtonW = 178;
  const menuButtonH = 30;
  const menuRowStep = 40;
  rect(menuPanelX, menuPanelY, menuPanelW, menuPanelH, 'rgba(4,10,8,0.58)', 10, 'rgba(255,255,255,0.08)', 1);

  for (let i = 0; i < menuItems.length; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = menuPanelX + 18 + col * 194;
    const y = menuPanelY + 16 + row * menuRowStep;
    const active = st.menuIndex === i;
    drawButton(x, y, menuButtonW, menuButtonH, menuItems[i].label, active, menuItems[i].color, active);
    if (active) {
      txt('▶', x - 14, y + menuButtonH / 2, 8, menuItems[i].color, true);
      txt('◀', x + menuButtonW + 14, y + menuButtonH / 2, 8, menuItems[i].color, true);
    }
  }

  const desk = getArchitectDeskCardRect();
  const deskHovered = st.mouseX >= desk.x && st.mouseX <= desk.x + desk.w && st.mouseY >= desk.y && st.mouseY <= desk.y + desk.h;
  const deskStatusLine = latestUnreadFootnote
    ? `${unreadCount} NEW FILE${unreadCount === 1 ? '' : 'S'}`
    : latestFootnote ? 'LATEST FILED' : 'ARCHIVE CALM';
  const deskPreviewLines = latestFootnote
    ? wrapLines(latestFootnote.text.replace(/^\d+\.\s*/, ''), 20).slice(0, 1)
    : ['No marginalia yet.'];
  rect(desk.x, desk.y, desk.w, desk.h, deskHovered ? 'rgba(28,18,10,0.9)' : 'rgba(20,12,8,0.8)', 8, hasUnreadFootnotes ? COL.gold : '#6f5631', hasUnreadFootnotes ? 2 : 1);
  if (deskHovered) {
    rect(desk.x + 4, desk.y + 4, desk.w - 8, desk.h - 8, 'rgba(255,255,255,0.02)', 6, 'rgba(255,215,0,0.14)', 1);
  }
  rect(desk.x + 10, desk.y + 10, desk.w - 20, 22, hasUnreadFootnotes ? 'rgba(255,215,0,0.12)' : 'rgba(255,255,255,0.04)', 5, hasUnreadFootnotes ? 'rgba(255,215,0,0.25)' : 'rgba(255,255,255,0.08)', 1);
  txt('ARCHITECT DESK', desk.x + desk.w / 2, desk.y + 21, 4.5, hasUnreadFootnotes ? COL.gold : '#b9965a', false);
  txt(deskStatusLine, desk.x + desk.w / 2, desk.y + 50, 4.4, hasUnreadFootnotes ? COL.gold : '#8c9298', false);
  if (latestFootnote) {
    txt(`FILE #${latestFootnote.id.toString().padStart(2, '0')}`, desk.x + desk.w / 2, desk.y + 72, 5.4, COL.cyan, false);
    deskPreviewLines.forEach((line, idx) => {
      txt(line, desk.x + desk.w / 2, desk.y + 102 + idx * 16, 4.6, '#e6dfd2', false);
    });
  } else {
    deskPreviewLines.forEach((line, idx) => {
      txt(line, desk.x + desk.w / 2, desk.y + 98 + idx * 18, 4.6, COL.dim, false);
    });
  }
  rect(desk.x + 14, desk.y + desk.h - 27, desk.w - 28, 18, deskHovered ? 'rgba(255,215,0,0.16)' : 'rgba(255,255,255,0.05)', 5, deskHovered ? 'rgba(255,215,0,0.35)' : 'rgba(255,255,255,0.08)', 1);
  txt(deskHovered ? 'CLICK TO OPEN LEDGER' : 'OPEN LEDGER', desk.x + desk.w / 2, desk.y + desk.h - 17, 3.6, deskHovered ? COL.gold : hasUnreadFootnotes ? COL.cyan : '#9aa4af', false);

  txt(`${Object.keys(st.milestones).length} milestones • ${menuItems.length} menu routes live`, W / 2, 516, 5, COL.gold, false);
  txt(`Unlocked worlds: ${st.worldsUnlocked.length}/${WORLDS.length} • Wealth: $${Math.floor(st.wealth).toLocaleString()}`, W / 2, 534, 5, COL.cyan, false);
  txt((st.storyLog[0] || 'No fresh scandal yet.').slice(0, 70), W / 2, 550, 4, '#86909b', false);
}

// USER-PLAYTEST-FIX — Training Camp merged into the Arcade (they were the same
// idea twice); the menu is now an exact 2×6 grid with no orphan row.
function getMenuItems() {
  const items = [];
  items.push(st.continueAvailable ? { label: '▶ CONTINUE RUN', action: 'continue', color: COL.gold } : { label: '▶ NEW RUN', action: 'new', color: COL.grn });
  items.push({ label: '🗺️ WORLD MAP', action: 'worldmap', color: COL.cyan });
  items.push({ label: '🎪 JOB FAIR', action: 'jobfair', color: COL.gold });
  items.push({ label: '🔄 BENCH', action: 'bench', color: COL.teal });
  items.push({ label: '🎮 ARCADE & CAMP', action: 'arcade', color: COL.cyan });
  items.push({ label: '📺 WATCH MODE', action: 'watch', color: COL.pink });
  items.push({ label: '📦 REPO', action: 'repo', color: COL.grn });
  items.push({ label: '🛒 MARKET', action: 'shop', color: COL.yel });
  items.push({ label: '🏆 LEADERBOARD', action: 'leaderboard', color: COL.gold });
  items.push({ label: '⚙️ SETTINGS', action: 'settings', color: COL.cyan });
  const unreadCount = getUnreadArchitectFootnoteIds().length;
  items.push({ label: unreadCount > 0 ? `🖋️ FOOTNOTES • ${unreadCount}` : '🖋️ FOOTNOTES', action: 'footnotes', color: unreadCount > 0 ? COL.gold : COL.gold });
  items.push({ label: '📜 CREDITS', action: 'credits', color: '#aaa' });
  return items;
}

function menuAction(action) {
  if (action === 'new') startNewRun(1);
  else if (action === 'continue') {
    if (!loadRun()) startNewRun(1);
    playClick();
  }
  else if (action === 'worldmap') transitionTo('worldmap');
  else if (action === 'jobfair') { refreshJobOffers(); transitionTo('jobfair'); }
  else if (action === 'bench') transitionTo('bench');
  else if (action === 'training') transitionTo('training');
  else if (action === 'arcade') transitionTo('arcade');
  else if (action === 'watch') { createWatchMatch(); transitionTo('watch'); }
  else if (action === 'repo') transitionTo('repo');
  else if (action === 'shop') transitionTo('shop');
  else if (action === 'leaderboard') transitionTo('leaderboard');
  else if (action === 'settings') transitionTo('settings');
  else if (action === 'footnotes') {
    st.footnoteLedgerScroll = 0;
    clearFootnoteLedgerFocus();
    focusLatestUnreadArchitectFootnote() || focusLatestArchitectFootnote();
    transitionTo('footnotes');
  }
  else if (action === 'credits') transitionTo('credits');
  else if (action === 'preview_epilogue') {
    st.previewOverlay = 'epilogue';
    st.screen = SCREEN.EPILOGUE;
  }
  else if (action === 'preview_spoon') {
    st.previewOverlay = 'spoon';
    st.currentSpoon = CEREMONIAL_SPOONS[CEREMONIAL_SPOONS.length - 1] || CEREMONIAL_SPOONS[0] || null;
    st.screen = 'spoon_ceremony';
  }
  playClick();
}

function clickMenu(mx, my) {
  const desk = getArchitectDeskCardRect();
  if (mx > desk.x && mx < desk.x + desk.w && my > desk.y && my < desk.y + desk.h) {
    const items = getMenuItems();
    const footnoteIndex = items.findIndex(item => item.action === 'footnotes');
    if (footnoteIndex >= 0) st.menuIndex = footnoteIndex;
    menuAction('footnotes');
    return;
  }

  const items = getMenuItems();
  // USER-PLAYTEST-FIX — hitboxes track the narrowed 2×6 menu grid
  const menuPanelX = 146;
  const menuPanelY = 194;
  const menuButtonW = 178;
  const menuButtonH = 30;
  const menuRowStep = 40;
  for (let i = 0; i < items.length; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = menuPanelX + 18 + col * 194;
    const y = menuPanelY + 16 + row * menuRowStep;
    if (mx > x && mx < x + menuButtonW && my > y && my < y + menuButtonH) {
      st.menuIndex = i;
      menuAction(items[i].action);
      return;
    }
  }
}

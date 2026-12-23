// SkyDisorder — The world map.

function drawWorldMap() {
  rect(0, 0, W, H, 'rgba(0,0,0,0.94)');
  panel(28, 18, W - 56, H - 36, '🗺️ WORLD MAP');
  txt('Clear each world and raise funding to unlock the next one.', W / 2, 54, 6, '#a8b4c0', false);
  txt('Hotkeys: 1-3 strategy cards, 4-8 world shortcuts.', W / 2, 68, 5, COL.gold, false);
  rect(32, 438, 436, 76, 'rgba(6,12,18,0.76)', 8, COL.pur, 1);
  txt('BOARDROOM STRATEGY', 250, 452, 6, COL.gold, false);
  // USER-PLAYTEST-FIX — strategy offers were only generated when a run started,
  // so this section rendered empty from the menu. Lazily populate it.
  if (!st.strategyOffers.length) refreshStrategyOffers();
  for (let i = 0; i < st.strategyOffers.length; i++) {
    const card = st.strategyOffers[i];
    const x = 42 + i * 142;
    const y = 464;
    rect(x, y, 132, 42, 'rgba(0,0,0,0.4)', 6, COL.cyan, 1);
    txt(`${i + 1}. ${card.icon} ${card.title}`.slice(0, 20), x + 66, y + 12, 4, COL.yel, false);
    txt(card.desc.slice(0, 28), x + 66, y + 28, 3, '#9fb0c0', false);
  }
  rect(484, 438, 234, 76, 'rgba(6,12,18,0.76)', 8, COL.teal, 1);
  txt('RECENT SATIRE', 601, 452, 6, COL.cyan, false);
  txt((st.storyLog[0] || 'The memo is pending.').slice(0, 44), 601, 474, 4, '#dbe4ef', false);
  txt((st.storyLog[1] || 'No additional embarrassment yet.').slice(0, 44), 601, 492, 4, '#9fb0c0', false);
  for (let i = 0; i < WORLDS.length; i++) {
    const w = WORLDS[i];
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 40 + col * 172;
    const y = 84 + row * 175;
    const unlocked = canEnterWorld(w.id) || st.worldsUnlocked.includes(w.id);
    const current = st.currentWorld === w.id && st.runActive;
    rect(x, y, 156, 155, unlocked ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.5)', 8, current ? COL.gold : unlocked ? COL.grn : '#333', current ? 2 : 1);
    const g = X.createLinearGradient(x, y + 24, x, y + 72);
    g.addColorStop(0, w.sky[0]); g.addColorStop(1, w.sky[1]);
    X.fillStyle = g; X.fillRect(x + 4, y + 24, 148, 48);
    txt(`W${w.id}`, x + 78, y + 14, 8, current ? COL.gold : COL.cyan, false);
    const req = WORLD_REQUIREMENTS[w.id] || WORLD_REQUIREMENTS[1];
    txt(w.name, x + 78, y + 88, 6, unlocked ? COL.yel : '#666', false);
    txt(`${w.tag} • ${w.holes} holes`, x + 78, y + 108, 5, '#9aa4af', false);
    txt(`Requires ${FUNDING_ROUNDS[w.fundingReq]}`, x + 78, y + 124, 5, unlocked ? COL.grn : COL.red, false);
    txt(`REP ${req.rep} • HYPE ${req.hype}`, x + 78, y + 140, 4, meetsWorldRequirement(w.id) ? COL.cyan : COL.ora, false);
    txt(`COMP ${req.compliance} • Q${req.quarter}`, x + 78, y + 152, 4, meetsWorldRequirement(w.id) ? COL.grn : COL.red, false);
    if (!unlocked) txt('🔒', x + 78, y + 54, 18, COL.white, false);
  }
  drawButton(W / 2 - 70, H - 44, 140, 28, '← BACK', true, '#888');
}

function currentWorldProgressFor(id) {
  return st.worldProgress[id] || 0;
}

function clickWorldMap(mx, my) {
  for (let i = 0; i < WORLDS.length; i++) {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 40 + col * 172;
    const y = 84 + row * 175;
    if (mx > x && mx < x + 156 && my > y && my < y + 155) {
      enterWorld(WORLDS[i].id);
      return;
    }
  }
  for (let i = 0; i < st.strategyOffers.length; i++) {
    const x = 42 + i * 142;
    const y = 464;
    if (mx > x && mx < x + 132 && my > y && my < y + 42) {
      applyStrategyOffer(i);
      return;
    }
  }
  if (mx > W / 2 - 70 && mx < W / 2 + 70 && my > H - 44 && my < H - 16) transitionTo('menu');
}

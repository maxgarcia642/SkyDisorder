// SkyDisorder — The Power Broker.

function consumeOwnedPowerup(id) {
  const item = st.powerups.find(p => p.id === id);
  if (!item || !item.owned) return false;
  item.owned = false;
  return true;
}

function buyPowerup(id) {
  const item = st.powerups.find(p => p.id === id);
  if (!item || st.money < item.cost) return false;
  st.money -= item.cost;
  // USER-PLAYTEST-FIX — instant-effect powerups resolve on purchase
  if (id === 'life') st.maxStrikes += 1;
  else if (id === 'prblast') {
    st.hype = clamp(st.hype + 10, 0, 100);
    addPopup('📣 The Corridor hears of thee. HYPE +10', W / 2, H / 2 - 26, COL.pink, 9);
  }
  else if (id === 'shredder') {
    st.auditRisk = clamp(st.auditRisk - 12, 0, 100);
    addPopup('🗑️ Documents "archived." AUDIT −12', W / 2, H / 2 - 26, COL.cyan, 9);
  }
  else item.owned = true;
  addPopup(`Purchased ${item.name}`, W / 2, H / 2, COL.grn, 11);
  playSuccess();
  saveRun();
  return true;
}

function buyEquipment(id) {
  const item = st.equipment.find(p => p.id === id);
  if (!item || st.money < item.cost || item.owned) return false;
  st.money -= item.cost;
  item.owned = true;
  addPopup(`Purchased ${item.name}`, W / 2, H / 2, COL.grn, 11);
  playSuccess();
  saveRun();
  return true;
}

function toggleEquipment(id) {
  const item = st.equipment.find(e => e.id === id);
  if (!item || !item.owned) return;
  item.equipped = !item.equipped;
  addPopup(`${item.name} ${item.equipped ? 'equipped' : 'unequipped'}`, W / 2, H / 2, item.equipped ? COL.cyan : COL.dim, 10);
  playClick();
  saveRun();
}

function drawShop() {
  rect(0, 0, W, H, 'rgba(0,0,0,0.94)');
  panel(30, 20, W - 60, H - 40, '🛒 MARKETPLACE');
  txt(`Cash $${Math.floor(st.money).toLocaleString()}`, W - 46, 52, 7, COL.grn, false, 'right'); // USER-PLAYTEST-FIX — right-aligned so big balances never clip
  drawButton(50, 46, 120, 28, 'POWERUPS', st.shopTab === 'powerups', COL.cyan);
  drawButton(184, 46, 120, 28, 'EQUIPMENT', st.shopTab === 'equipment', COL.cyan);
  txt('Powerups are one-use. Equipment stays owned and can be toggled.', W / 2, 84, 5, '#a8b4c0', false);

  const items = st.shopTab === 'powerups' ? st.powerups : st.equipment;
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const x = 50 + (i % 2) * 330;
    const y = 98 + Math.floor(i / 2) * 100;
    const owned = !!it.owned;
    const hovered = st.mouseX > x && st.mouseX < x + 300 && st.mouseY > y && st.mouseY < y + 84;
    rect(x, y, 300, 84, hovered ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.46)', 8, owned ? COL.grn : hovered ? COL.white : COL.cyan, owned ? 2 : 1);
    txt(it.icon, x + 28, y + 30, 18, COL.yel, false);
    txt(it.name, x + 150, y + 20, 7, COL.yel, false);
    wrapLines(it.desc, 28).slice(0, 2).forEach((line, idx) => txt(line, x + 150, y + 42 + idx * 14, 4, '#a8b4c0', false));
    if (st.shopTab === 'equipment' && owned) {
      drawButton(x + 196, y + 54, 84, 22, it.equipped ? 'EQUIPPED' : 'TOGGLE', it.equipped, it.equipped ? COL.grn : COL.ora);
    } else {
      drawButton(x + 196, y + 54, 84, 22, owned ? 'OWNED' : `$${it.cost}`, owned, owned ? COL.grn : st.money >= it.cost ? COL.grn : '#666');
    }
  }

  drawButton(W / 2 - 70, H - 42, 140, 28, '← BACK', true, '#888');
}

function clickShop(mx, my) {
  if (mx > 50 && mx < 170 && my > 46 && my < 70) { st.shopTab = 'powerups'; playClick(); return; }
  if (mx > 184 && mx < 304 && my > 46 && my < 70) { st.shopTab = 'equipment'; playClick(); return; }
  const items = st.shopTab === 'powerups' ? st.powerups : st.equipment;
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const x = 50 + (i % 2) * 330;
    const y = 98 + Math.floor(i / 2) * 100;
    if (mx > x + 196 && mx < x + 280 && my > y + 54 && my < y + 76) {
      if (st.shopTab === 'powerups') buyPowerup(it.id);
      else if (it.owned) toggleEquipment(it.id);
      else buyEquipment(it.id);
      return;
    }
  }
  if (mx > W / 2 - 70 && mx < W / 2 + 70 && my > H - 42 && my < H - 14) transitionTo('menu');
}

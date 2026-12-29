// SkyDisorder — The market: things for one hole, and things to wear.

function consumeOwnedPowerup(id) {
  const item = st.powerups.find(p => p.id === id);
  if (!item || !item.owned) return false;
  item.owned = false;
  return true;
}

/** Prices grow with the worlds, slower than the purses do. Every extra strike costs more than the one before. */
const powerupCost = (item) => Math.round(item.cost * purseScale() ** 0.8 * (item.id === 'life' ? 1.6 ** (st.maxStrikes - 3) : 1) / 10) * 10;
const STRIKES_MOST = 5;

function buyPowerup(id) {
  const item = st.powerups.find(p => p.id === id); if (!item) return false;
  const cost = powerupCost(item), no = item.owned ? `${item.name} is already in the bag` : id === 'life' && st.maxStrikes >= STRIKES_MOST ? `${STRIKES_MOST} strikes is all the Committee allows` : st.money <= cost ? `Not enough cash: ${dollars(cost)}` : '';
  if (no) { sayLine(no, COL.red); playFail(); return false; }
  st.money -= cost; let what = 'it is in the bag';
  if (id === 'life') { st.maxStrikes += 1; what = `strikes allowed: ${st.maxStrikes}`; }
  else if (id === 'prblast') { st.hype = clamp(st.hype + 10, 0, 100); what = 'the Corridor hears of thee. Hype +10'; }
  else if (id === 'shredder') { st.auditRisk = clamp(st.auditRisk - 12, 0, 100); what = 'documents archived. Audit risk −12'; }
  else item.owned = true;
  sayLine(`${item.name}: ${what}`, COL.grn); playSuccess(); saveRun();
  return true;
}
function buyEquipment(id) {
  const item = st.equipment.find(p => p.id === id); if (!item || item.owned) return false;
  if (st.money <= item.cost) { sayLine(`Not enough cash: ${dollars(item.cost)}`, COL.red); playFail(); return false; }
  st.money -= item.cost; item.owned = item.equipped = true;
  sayLine(`${item.name}: ${item.desc}`, COL.grn); playSuccess(); saveRun();
  return true;
}
function toggleEquipment(id) {
  const item = st.equipment.find(e => e.id === id); if (!item || !item.owned) return;
  item.equipped = !item.equipped; playClick(); saveRun();
}

function drawShop() {
  const wear = st.shopTab === 'equipment', tab = (to) => () => { st.shopTab = to; playClick(); };
  page('MARKET', COL.gold, '', dollars(st.money));
  [['FOR ONE HOLE', 'powerups', 34, 'ArrowLeft'], ['TO KEEP', 'equipment', 202, 'ArrowRight']].forEach(([label, to, left, key]) => { const { x, y, w } = UI.at(left, 60, 160, 30, 8); UI.button(x, y, w, 30, label, tab(to), { px: 20, on: wear === (to === 'equipment'), color: COL.cyan, key }); });
  UI.line(wear ? 'Bought once. Click to take it off or put it on.' : 'Used up by the next hole that has use for it.', W - 38, 76, 18, COL.mute, 'right');
  (wear ? st.equipment : st.powerups).forEach((it, i) => {
    const { x, y, w } = UI.at(34 + (i % 2) * 344, 100 + (i >> 1) * 99, 338, 92), cost = wear ? it.cost : powerupCost(it), full = it.id === 'life' && st.maxStrikes >= STRIKES_MOST, can = st.money > cost && !full, act = () => (!wear ? buyPowerup(it.id) : it.owned ? toggleEquipment(it.id) : buyEquipment(it.id));
    rect(x, y, w, 92, it.owned ? 'rgba(74,222,128,.09)' : 'rgba(255,255,255,.05)', 8, it.owned ? COL.grn : 'rgba(255,255,255,.22)', 1.5);
    small(it.icon, x + 32, y + 46, 34, '#fff', 'center'); small(it.name, x + 64, y + 19, 22, COL.yel); smallWrap(it.desc, x + 64, y + 42, 17, w - 160, COL.pale, 'left', 3);
    const label = full ? 'ENOUGH' : !it.owned ? dollars(cost) : !wear ? 'IN THE BAG' : it.equipped ? 'WORN' : 'PUT ON';
    UI.button(x + w - 92, y + 28, 84, 36, label, act, { px: label.length > 7 ? 17 : 21, key: String(i + 1), on: it.owned ? wear && it.equipped : can, off: full || (it.owned ? !wear : !can), color: it.owned && !it.equipped ? COL.ora : COL.grn });
  });
  backButton();
}

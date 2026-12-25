// SkyDisorder — The world map: eight worlds, what opens them, and what the board could do about it.

/** What a world asks for. → [{ text, ok }] */
function worldNeeds(id) {
  const world = WORLDS.find(w => w.id === id), need = WORLD_REQUIREMENTS[id] || WORLD_REQUIREMENTS[1], before = WORLDS.find(w => w.id === id - 1), list = [];
  if (before && (st.worldProgress[before.id] || 0) < before.holes) list.push({ text: `clear World ${before.id}`, ok: false });
  if (world.fundingReq) list.push({ text: FUNDING_ROUNDS[world.fundingReq], ok: st.funding >= world.fundingReq });
  for (const [key, asked, name] of [['reputation', 'rep', 'rep'], ['hype', 'hype', 'hype'], ['compliance', 'compliance', 'comp']]) if (need[asked]) list.push({ text: `${name} ${need[asked]}`, ok: st[key] >= need[asked] });
  if (need.quarter > 1) list.push({ text: `Q${need.quarter}`, ok: st.quarter >= need.quarter });
  return list;
}

function drawWorldMap() {
  UI.begin(); if (!st.strategyOffers.length) refreshStrategyOffers(); drawBackground(); rect(0, 0, W, H, 'rgba(8,4,20,.8)');
  txt('WORLD MAP', 20, 26, 17, COL.yel, true, 'left'); small(`${dollars(st.money)}  ${FUNDING_ROUNDS[st.funding]}  rep ${Math.round(st.reputation)}  hype ${Math.round(st.hype)}  comp ${Math.round(st.compliance)}  Q${st.quarter}`, W - 20, 27, 21, COL.pale, 'right');
  WORLDS.forEach((w, i) => {
    const x = 20 + (i % 4) * 179, y = 48 + (i >> 2) * 162, wide = 173, high = 154, played = Math.min(st.worldProgress[w.id] || 0, w.holes), open = canEnterWorld(w.id), here = st.currentWorld === w.id, hover = st.mouseX > x && st.mouseX < x + wide && st.mouseY > y && st.mouseY < y + high, sky = loadSprite(GolfCourse.STYLES[w.id].sky);
    rect(x, y, wide, high, 'rgba(12,7,26,.92)', 8); X.save(); roundRectPath(X, x + 1, y + 1, wide - 2, 62, 8); X.clip(); if (sky.complete && sky.naturalWidth) drawCover(sky, x, y, wide, 62); else { X.fillStyle = w.sky[0]; X.fillRect(x, y, wide, 62); } if (!open && played < w.holes) { X.fillStyle = 'rgba(8,4,20,.68)'; X.fillRect(x, y, wide, 62); } X.restore();
    rect(x, y, wide, high, 'rgba(0,0,0,0)', 8, hover ? '#fff' : here ? COL.gold : open ? COL.grn : 'rgba(255,255,255,.2)', here || hover ? 2.5 : 1.5); small(`WORLD ${w.id}`, x + 10, y + 14, 20, '#fff', 'left', true);
    const state = played >= w.holes ? ['CLEARED', COL.gold] : open ? [here && played ? `HOLE ${played + 1}` : 'OPEN', COL.grn] : ['LOCKED', '#c9bfe0']; small(state[0], x + wide - 9, y + 14, 19, state[1], 'right', true); small(w.name, x + wide / 2, y + 76, Math.min(20, (wide - 12) / (w.name.length * readWide)), open || played ? COL.yel : COL.pale, 'center'); small(`${w.tag}, ${w.holes} holes`, x + wide / 2, y + 94, 16, COL.mute, 'center');
    const needs = worldNeeds(w.id); if (!needs.length) small('open to everyone', x + wide / 2, y + 114, 17, '#7be0a0', 'center'); else drawChanges(needs.map(n => ({ text: n.text, good: n.ok })), x + wide / 2, y + 112, wide - 14, 17, 3); UI.area(x, y, wide, high, () => enterWorld(w.id), w.id > 3 ? String(w.id) : '');
  });
  const used = st.strategyAt === st.totalHolesCleared; small('BOARDROOM STRATEGY', 20, 384, 21, COL.gold); small(used ? 'The board has decided. It meets again after the next hole.' : 'One a hole. It works at once and for three holes more.', W - 20, 384, 18, used ? COL.ora : COL.mute, 'right');
  st.strategyOffers.forEach((card, i) => {
    const x = 20 + i * 239, y = 396, hover = !used && st.mouseX > x && st.mouseX < x + 232 && st.mouseY > y && st.mouseY < y + 104; X.save(); if (used) X.globalAlpha = 0.5; rect(x, y, 232, 104, hover ? 'rgba(60,40,96,.95)' : 'rgba(12,7,26,.92)', 8, hover ? '#fff' : COL.cyan, 1.5);
    small(`${i + 1}  ${card.title}`, x + 12, y + 15, 20, COL.yel); smallWrap(card.desc, x + 12, y + 33, 16, 212, COL.pale, 'left', 3, 13.5); drawChanges(changesOf(card), x + 116, y + 78, 220, 16, 2); X.restore(); UI.area(x, y, 232, 104, () => applyStrategyOffer(i), String(i + 1));
  });
  UI.button(W / 2 - 90, 512, 180, 34, 'BACK', () => { playClick(); transitionTo('menu'); }, { px: 24, key: 'Escape', color: COL.mute });
}

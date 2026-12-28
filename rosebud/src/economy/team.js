// SkyDisorder — The team: the job fair, the bench, the training camp.

const TEAM_MOST = 4, BENCH_MOST = 6;

function initTeam() {
  st.roster = ['bentonville_chad', 'fayetteville_fran', 'burnout_becky'];
  st.bench = [];
  st.teamStats = {};
  for (const id of st.roster) st.teamStats[id] = { stamina: 100, morale: 75, loyalty: 50 };
}

function adjustTeamMorale(delta) {
  for (const id of [...st.roster, ...st.bench]) {
    const t = st.teamStats[id]; if (t) t.morale = clamp(t.morale + delta, 0, 100);
  }
}

// ── hiring, benching, letting go ─────────────────────────────────────────────────────────
/** Nine people who are looking for work. Those who came out of the player's own uploads stand in front, four at most. */
function refreshJobOffers() {
  const taken = new Set([...st.roster, ...st.bench]), own = new Set(st.discovered.hires.map(h => h.id));
  const pool = Object.keys(ARCHETYPE_STATS).filter(id => !taken.has(id)).sort(() => Math.random() - 0.5);
  st.jobOffers = [...pool.filter(id => own.has(id)).slice(0, 4), ...pool.filter(id => !own.has(id))].slice(0, 9).map(id => ({
    id,
    cost: ARCHETYPE_STATS[id].hireCost,
    signingBonus: Math.random() < 0.3 ? 200 + Math.floor(Math.random() * 350) : 0,
    line: getJobOfferLine(id),
  }));
}

function hireCharacter(id, cost, signingBonus = 0) {
  const who = ARCHETYPE_STATS[id], waits = st.roster.length >= TEAM_MOST;
  const no = !who ? 'Nobody by that name' : st.money <= cost ? `Not enough cash for ${who.name}` : waits && st.bench.length >= BENCH_MOST ? 'The team is full. Let somebody go at the bench first' : '';
  if (no) { sayLine(no, COL.red); playFail(); return; }
  st.money += signingBonus - cost;
  (waits ? st.bench : st.roster).push(id);
  st.teamStats[id] = { stamina: 100, morale: 75, loyalty: 55 };
  st.jobOffers = st.jobOffers.filter(o => o.id !== id);
  sayLine(`${who.name} joins${waits ? ' and waits on the bench' : ''}. "${getArchetypeVoiceLine(id, 'brag')}"`, COL.grn);
  playSuccess(); saveRun();
}

/** The first of the team swings. */
function letSwing(index) {
  if (index < 1 || index >= st.roster.length) return;
  st.roster.unshift(st.roster.splice(index, 1)[0]);
  sayLine(`${ARCHETYPE_STATS[st.roster[0]].name} takes the club`, COL.yel); playClick(); saveRun();
}
function moveRosterToBench(index) {
  if (index < 0 || index >= st.roster.length || st.bench.length >= BENCH_MOST) return;
  if (st.roster.length === 1) { sayLine('Somebody has to swing. Activate another first', COL.red); playFail(); return; }
  const id = st.roster.splice(index, 1)[0]; st.bench.push(id);
  sayLine(`${ARCHETYPE_STATS[id].name} sits down`, COL.ora); playClick(); saveRun();
}
function moveBenchToRoster(index) {
  if (index < 0 || index >= st.bench.length || st.roster.length >= TEAM_MOST) return;
  const id = st.bench.splice(index, 1)[0]; st.roster.push(id);
  sayLine(`${ARCHETYPE_STATS[id].name} is back on the team`, COL.grn); playClick(); saveRun();
}
function fireBenchCharacter(index) {
  if (index < 0 || index >= st.bench.length) return;
  const id = st.bench.splice(index, 1)[0], { name } = ARCHETYPE_STATS[id]; delete st.teamStats[id];
  if (Math.random() < 0.25) {
    const damages = Math.round((400 + Math.random() * 1400) * purseScale() / 10) * 10; st.money -= damages;
    sayLine(`${name} is let go, and sues. The settlement: ${dollars(-damages)}`, COL.red); playFail();
  } else { sayLine(`${name} is let go, with a handshake and a tote bag`, COL.ora); playClick(); }
  saveRun();
}

/** After a hole: the one who swung is tired, everybody else has rested. */
function updateTeamAfterHole(result) {
  const active = st.roster[0], t = active && st.teamStats[active]; if (!t) return;
  const shoes = st.equipment.some(e => e.id === 'shoes' && e.equipped), who = ARCHETYPE_STATS;
  t.morale = clamp(t.morale + { great: 7, good: 3, bad: -4, terrible: -8 }[result], 0, 100);
  t.stamina = clamp(t.stamina - { great: 6, good: 8, bad: 11, terrible: 14 }[result] * (shoes ? 0.6 : 1), 0, 100);
  const rest = (ids, by) => { for (const id of ids) { const r = st.teamStats[id]; if (r) { r.stamina = clamp(r.stamina + by * (shoes ? 1.5 : 1), 0, 100); r.morale = clamp(r.morale + 2, 0, 100); } } };
  rest(st.roster.slice(1), 12); rest(st.bench, 24);

  if (t.stamina <= 10) {                                                       // the freshest of the others takes over
    const strength = (id) => st.teamStats[id]?.stamina || 0, fresh = [...st.roster.slice(1), ...st.bench].filter(id => strength(id) > 30).sort((a, b) => strength(b) - strength(a))[0];
    if (fresh) {
      const i = st.roster.indexOf(fresh); if (i > 0) st.roster[i] = active; else st.bench[st.bench.indexOf(fresh)] = active;
      st.roster[0] = fresh; sayLine(`${who[active].name} is worn out. ${who[fresh].name} takes the club`, COL.cyan);
    }
  }
  if (t.morale < 18 && st.roster.length + st.bench.length > 1 && Math.random() < (18 - t.morale) / 45) {
    st.roster = st.roster.filter(id => id !== active); st.bench = st.bench.filter(id => id !== active); delete st.teamStats[active];
    if (!st.roster.length) st.roster.push(st.bench.shift());
    sayLine(`${who[active].name} ${pickRandom(['rage quit', 'ghosted the org chart', 'took a better offer'])}!`, COL.red);
  }
}

// ── the job fair ─────────────────────────────────────────────────────────────────────────
/** A picture, or the first letter for somebody who has none. */
function drawFaceOf(id, x, y, s, edge) {
  const who = ARCHETYPE_STATS[id], img = faceOf(id); GolfHud.face(img, x, y, s, edge || who.accent);
  if (!img) { rect(x + 2, y + 2, s - 4, s - 4, who.color, 4); small(who.name[0], x + s / 2, y + s / 2, s * 0.9, st.settings.contrast ? '#000' : who.accent, 'center'); }
}
function drawJobFair() {
  if (firstThisHole('fair') || !st.jobOffers.length) refreshJobOffers();                                              // new faces after every hole
  page('JOB FAIR', COL.gold, `team ${st.roster.length} of ${TEAM_MOST}, bench ${st.bench.length} of ${BENCH_MOST}`, dollars(st.money)); UI.line('skill widens the green zone', W - 38, 518, 18, COL.mute, 'right');
  const said = (offer) => offer.line || ARCHETYPE_STATS[offer.id].quote, rows = (offer, px, wide = 206) => smallLines(said(offer), px, wide).length;
  const high = 138 + (FLOW.on ? 11.6 * Math.max(0, ...st.jobOffers.map(o => rows(o, 15) - 4)) : 0);                // with LARGE TEXT a card is as high as the longest of what they say
  st.jobOffers.forEach((offer, i) => {
    const who = ARCHETYPE_STATS[offer.id], { x, y, w } = UI.at(34 + (i % 3) * 229, 62 + Math.floor(i / 3) * 145, 222, high), end = y + high, can = st.money > offer.cost;
    rect(x, y, w, high, 'rgba(255,255,255,.05)', 8, who.accent, 1.5); drawFaceOf(offer.id, x + 8, y + 8, 50);
    small(who.name, x + 66, y + 17, 19, COL.yel); small(who.role, x + 66, y + 34, 16, COL.cyan);
    small('skill', x + 66, y + 51, 15, COL.mute); GolfHud.bar(x + 100, y + 48, 84, who.base / 100, GolfHud.health(who.base)); small(String(who.base), x + 214, y + 51, 17, '#fff', 'right');
    const long = rows(offer, 16, 204) > 3, px = !long ? 16 : FLOW.on || rows(offer, 15) < 5 ? 15 : 14; smallWrap(said(offer), x + 10, y + (long ? 67 : 72), px, 206, COL.pale, 'left', !long ? 3 : FLOW.on ? 99 : 4, long ? 11.6 : 14.5);
    small(dollars(offer.cost), x + 10, end - 17, 21, can ? COL.gold : COL.red); if (offer.signingBonus) small(`brings ${dollars(offer.signingBonus)}`, x + 64, end - 16, 15, COL.grn);
    UI.button(x + 140, end - 27, 74, 23, 'HIRE', () => hireCharacter(offer.id, offer.cost, offer.signingBonus), { px: 20, on: can, off: !can, color: COL.grn, key: String(i + 1), who: offer.id });
  });
  if (!st.jobOffers.length) UI.line('Everybody in Quillhaven already works here.', W / 2, 260, 24, COL.pale, 'center');
  UI.foot(34, 502, 190, 32, 'OTHERS, FOR $500', () => { if (st.money <= 500) { playFail(); return; } st.money -= 500; refreshJobOffers(); playClick(); saveRun(); }, { px: 20, off: st.money <= 500, color: COL.ora, key: 'r' });
  backButton();
}

// ── the bench ────────────────────────────────────────────────────────────────────────────
const TALK = { id: '', text: '', until: 0 };
/** One of them says something, and somebody else a few seconds later: when there has been time to read it, as with every other line. */
function benchTalk() {
  const all = [...st.roster, ...st.bench]; if (!all.length) return '';
  if (st.time > TALK.until || !all.includes(TALK.id)) { TALK.id = pickRandom(all); TALK.text = `${ARCHETYPE_STATS[TALK.id].name}: "${getBenchVoiceLine(TALK.id)}"`; TALK.until = st.time + Math.max(7, 1.6 + TALK.text.length * 0.045) * slowReading(); }
  return TALK.text;
}
function drawBench() {
  page('THE BENCH', COL.cyan, 'the first of the team swings', dollars(st.money));
  const bars = (t, x, y, wide) => {
    small('strength', x, y, 15, COL.mute); GolfHud.bar(x + 52, y - 3, wide - 52, t.stamina / 100, GolfHud.health(t.stamina));
    small('morale', x, y + 17, 15, COL.mute); GolfHud.bar(x + 52, y + 14, wide - 52, t.morale / 100, COL.cyan);
  };
  for (let i = 0; i < TEAM_MOST; i++) {
    const id = st.roster[i], who = id && ARCHETYPE_STATS[id], { x, y, w } = UI.at(34 + i * 172, 56, 165, 178), mid = x + (w - 1) / 2;
    rect(x, y, w, 178, id ? 'rgba(74,222,128,.07)' : 'rgba(255,255,255,.03)', 8, !id ? COL.line : i ? COL.grn : COL.yel, 1.5);
    if (!id) { small('nobody', mid, y + 89, 19, '#7d7396', 'center'); continue; }
    small(who.name, mid, y + 14, 19, i ? '#fff' : COL.yel, 'center'); drawFaceOf(id, x + 8, y + 26, 52);
    small(who.role, x + 68, y + 36, 17, COL.cyan); small(`skill ${who.base}`, x + 68, y + 54, 17, COL.pale); small(dollars(who.hireCost), x + 68, y + 71, 15, COL.mute); bars(st.teamStats[id], x + 9, y + 91, w - 19);
    if (i) UI.button(x + 8, y + 119, w - 16, 25, 'SWING FIRST', () => letSwing(i), { px: 19, color: COL.yel, who: id }); else small('SWINGS NEXT', mid, y + 132, 21, COL.yel, 'center');
    UI.button(x + 8, y + 148, w - 16, 25, 'TO THE BENCH', () => moveRosterToBench(i), { px: 19, color: COL.ora, off: st.roster.length < 2 || st.bench.length >= BENCH_MOST, who: id });
  }
  UI.line('ON THE BENCH, WHERE THEY REST TWICE AS FAST', 38, 246, 17, COL.ora);
  for (let i = 0; i < BENCH_MOST; i++) {
    const id = st.bench[i], who = id && ARCHETYPE_STATS[id], { x, y, w } = UI.at(34 + (i % 3) * 229, 256 + Math.floor(i / 3) * 94, 222, 88);
    rect(x, y, w, 88, id ? 'rgba(255,152,0,.07)' : 'rgba(255,255,255,.03)', 8, id ? COL.ora : COL.line, 1.5);
    if (!id) { small('empty', x + 111, y + 44, 18, '#7d7396', 'center'); continue; }
    drawFaceOf(id, x + 8, y + 7, 46); small(who.name, x + 62, y + 14, 18, '#fff'); bars(st.teamStats[id], x + 62, y + 32, 150);
    UI.button(x + 8, y + 58, 100, 24, 'ACTIVATE', () => moveBenchToRoster(i), { px: 18, color: COL.grn, off: st.roster.length >= TEAM_MOST, who: id }); UI.button(x + 114, y + 58, 100, 24, 'LET GO', () => fireBenchCharacter(i), { px: 18, color: COL.red, who: id });
  }
  UI.fit(benchTalk(), W / 2, 470, 17, 700, 58, COL.gold); backButton();                                                 // four lines at the most: when somebody is unhappy there is a lot to say
}

// ── the training camp ────────────────────────────────────────────────────────────────────
function startDrill(index) {
  st.trainingDrill = TRAINING_DRILLS[index]; st.trainingMini = createMinigameInstance(st.trainingDrill.mini);
  playClick();
}
/** counts: false when it was broken off. The camp pays once a hole for each drill, and by how well it went. */
function endDrill(counts = true) {
  const mini = st.trainingMini, drill = st.trainingDrill; st.trainingMini = null; if (!mini) return;
  if (counts) {
    const end = onMinigameResolve(mini), score = mini.getScore(), who = st.teamStats[st.roster[0]]; let text = `${drill.name}: ${score} points`;
    const key = bestKey(drill.id); st.trainingBest[key] = Math.max(st.trainingBest[key] || 0, score);
    if (firstThisHole(`drill:${drill.id}`)) {
      const pay = Math.round(end.score * 2.4 * purseScale() / 10) * 10; st.money += pay; if (pay) text += `, +${dollars(pay)}`;
      if (end.won && who) { who.morale = clamp(who.morale + 5, 0, 100); text += ' and morale +5'; }
    }
    sayLine(text, end.won ? COL.grn : COL.ora); if (end.line) sayLine(end.line, COL.cyan); if (end.won) playSuccess(); else playFail(); saveMeta(); saveRun();
  } else playClick();
}
function updateTraining(dt) {
  const mini = st.trainingMini; if (!mini || miniWaits(mini)) return;
  mini.update(dt); if (mini.isDone()) endDrill();
}
function drawTraining() {
  if (st.trainingMini) {
    const mini = st.trainingMini, title = st.trainingDrill.name.toUpperCase(), below = 'The better the drill, the more the camp pays and the happier the team.', stop = () => endDrill(false);
    if (miniWaits(mini)) { UI.begin(); drawMiniPage(mini, title, below, 'OTHER DRILLS', stop); return; }
    drawShotGame(mini, title, below); underMini(high => UI.button(W / 2 - 90, 482, 180, high, 'STOP THE DRILL', stop, { px: 21, key: 'Escape', color: COL.red })); return;
  }
  const { level } = st.settings; page('TRAINING CAMP', COL.ora, `six ${level === 'normal' ? '' : `${level} `}drills, one pay a hole`, st.runActive ? dollars(st.money) : '');
  const high = FLOW.on ? 114 : 132;
  TRAINING_DRILLS.forEach((d, i) => {
    const { x, y, w } = UI.at(34 + (i % 2) * 344, 64 + (i >> 1) * 142, 338, high), hover = UI.over(x, y, w, high), paid = st.runActive && st.oncePerHole[`drill:${d.id}`] === st.totalHolesCleared;
    rect(x, y, w, high, hover ? 'rgba(255,152,0,.2)' : 'rgba(255,255,255,.05)', 8, hover ? '#fff' : COL.ora, 1.5); small(`${i + 1}  ${d.name}`, x + 16, y + 24, 26, COL.yel); smallWrap(d.desc, x + 16, y + 52, 19, w - 32, COL.pale, 'left', 2);
    small(`best ${st.trainingBest[bestKey(d.id)] || 0}`, x + 16, y + high - 20, 20, COL.gold); if (st.runActive) small(paid ? 'paid for this hole' : `pays up to ${dollars(Math.round(24 * purseScale()) * 10)}`, x + w - 16, y + high - 20, 18, paid ? COL.mute : COL.grn, 'right'); UI.area(x, y, w, high, () => startDrill(i), String(i + 1));
  });
  backButton(() => { playClick(); transitionTo('arcade'); }, 'TO THE ARCADE');
}

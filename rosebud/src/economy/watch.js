// SkyDisorder — Watch mode: two teams, three holes, nearest to the pin wins. Thou mayest bet play money on it.

const WATCH_COMMENTARY_A = [
  'Team Disruption steals the hole and immediately claims they invented golf!',
  'Disruption sinks it! Their newsletter will call this "product-market fit."',
  'Hole to Disruption. Somewhere, a deck updates itself.',
  'Disruption wins it and thanks their own grindset. The ball did the work.'
];
const WATCH_COMMENTARY_B = [
  'The Bootstrappers answer back! No funding, no fear, no lunch budget!',
  'Bootstrappers take it, with a club they fixed themselves. Twice.',
  'Hole to the Bootstrappers. The crowd nods. Henrietta pours.',
  'Bootstrappers win! Their victory speech: "okay, next hole."'
];
/** The field on the screen, and the seconds of one shot: swing, flight, and how long the winner is looked at. */
const WATCH = { x: 34, y: 190, w: 682, h: 200, tee: 96, pin: 596, turf: 350, swing: 0.5, flight: 1.3, act: 2.2, rest: 1.6, luck: 28 };

function teamStrength(ids) { return ids.reduce((sum, id) => sum + (ARCHETYPE_STATS[id]?.base || 50), 0) / Math.max(1, ids.length); }

function createWatchMatch() {
  const all = Object.keys(LOOKS).filter(id => ARCHETYPE_STATS[id]), gap = (ids) => Math.abs(teamStrength(ids.slice(0, 4)) - teamStrength(ids.slice(4))); let ids, tries = 0;
  do ids = all.sort(() => Math.random() - 0.5).slice(0, 8); while (gap(ids) > 5 && ++tries < 40);                 // nobody watches a match that is over before it starts
  st.watch = {
    teamA: { name: 'Team Disruption', ids: ids.slice(0, 4), score: 0 }, teamB: { name: 'Team Bootstrapper', ids: ids.slice(4, 8), score: 0 },
    bet: 0, betOn: null, pays: 0, phase: 'betting', hole: 1, act: 0, t: 0, lands: null, winner: null,
    commentary: 'Place thy bet. The house always wins. The house is a committee.',
  };
}
/** A match out of a save, if it is one that can be gone on with; otherwise none. */
function soundWatch(w) {
  const num = Number.isFinite, whole = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi, sum = (v) => num(v) && v >= 0;
  const team = (t) => !!t && typeof t.name === 'string' && whole(t.score, 0, 2) && Array.isArray(t.ids) && t.ids.length === 4 && t.ids.every(id => LOOKS[id] && ARCHETYPE_STATS[id]);
  const lands = (l) => (l === null ? w.act === 0 : Array.isArray(l) && l.length === 2 && l.every(p => p && num(p.far) && num(p.x)));
  return w && typeof w === 'object' && team(w.teamA) && team(w.teamB) && ['betting', 'sim', 'result'].includes(w.phase) && whole(w.hole, 1, 3) && whole(w.act, 0, 2) && num(w.t) && sum(w.bet) && sum(w.pays)
    && [null, 'A', 'B'].includes(w.betOn) && lands(w.lands) && typeof w.commentary === 'string' ? w : null;
}
/** What a bet on a side brings back: the fair odds from the teams' skill, less six percent for the Committee. */
function watchPays(side) {
  const { teamA, teamB } = st.watch, d = teamStrength(teamA.ids) - teamStrength(teamB.ids), n = WATCH.luck, tail = Math.max(0, n - Math.abs(d)) ** 2 / (2 * n * n), hole = d >= 0 ? 1 - tail : tail, match = hole * hole * (3 - 2 * hole);
  return Math.max(1.05, 0.94 / Math.max(0.05, side === 'A' ? match : 1 - match));
}
function placeWatchBet(amount, side) {
  const w = st.watch; if (!w || w.phase !== 'betting') return;
  if (amount && st.money <= amount) { sayLine('Not enough cash for that', COL.red); playFail(); return; }
  st.money -= amount; Object.assign(w, { bet: amount, betOn: amount ? side : null, pays: amount ? Math.round(amount * watchPays(side) / 10) * 10 : 0, phase: 'sim', t: 0, act: 0 }); playClick(); saveRun();
}

/** Both shots of a hole. The better the shot, the nearer it lies; a few run past the pin. */
function watchShots() {
  const w = st.watch; w.lands = [w.teamA, w.teamB].map(team => { const far = 12 + (112 - teamStrength(team.ids) - rand(0, WATCH.luck)) * 2.2; return { far, x: WATCH.pin + (far < 46 && Math.random() < 0.5 ? far : -far) }; });
}
function endWatchHole() {
  const w = st.watch; if (!w.lands) watchShots(); const a = w.lands[0].far <= w.lands[1].far; w.winner = a ? 'A' : 'B'; (a ? w.teamA : w.teamB).score += 1; w.commentary = pickRandom(a ? WATCH_COMMENTARY_A : WATCH_COMMENTARY_B);
}
function nextWatchHole() {
  const w = st.watch; w.lands = null; w.act = 0; w.t = 0; if (Math.max(w.teamA.score, w.teamB.score) < 2) { w.hole += 1; return; }
  w.phase = 'result'; const best = w.teamA.score > w.teamB.score ? 'A' : 'B'; if (!w.bet) { playClick(); return; }
  if (best === w.betOn) { st.money += w.pays; sayLine(`The bet is won: +${dollars(w.pays)}`, COL.grn); playSuccess(); } else { sayLine(`The bet is lost: ${dollars(-w.bet)}`, COL.red); playFail(); }
  saveRun();
}
function updateWatch(dt) {
  const w = st.watch; if (!w || w.phase !== 'sim') return; if (!w.lands) watchShots(); const before = w.t; w.t += dt;
  if (w.act < 2) {
    if (before < WATCH.swing && w.t >= WATCH.swing) GolfSound.play('iron', { volume: 0.5 });
    if (before < WATCH.swing + WATCH.flight && w.t >= WATCH.swing + WATCH.flight) { GolfSound.play('thud', { volume: 0.4 }); addBurst(w.lands[w.act].x, WATCH.turf - 4, w.act ? COL.pink : COL.cyan, 10, 90, false); }
    if (w.t > WATCH.act) { w.t = 0; w.act += 1; if (w.act === 2) endWatchHole(); }
  } else if (w.t > WATCH.rest) nextWatchHole();
}
function skipWatch() { const w = st.watch; while (w.phase === 'sim') { if (w.act < 2) endWatchHole(); nextWatchHole(); } }
/** Where the ball of shot i is. */
function watchBall(w, i) {
  const k = w.act > i ? 1 : w.act < i ? 0 : clamp((w.t - WATCH.swing) / WATCH.flight, 0, 1), land = w.lands ? w.lands[i].x : WATCH.tee + 40; return { x: lerp(WATCH.tee + 30, land, k), y: WATCH.turf - 4 - Math.sin(k * Math.PI) * 118, k };
}

function drawWatch() {
  if (!st.watch) createWatchMatch(); const w = st.watch, F = WATCH, betting = w.phase === 'betting';
  page('WATCH MODE', COL.pink, w.phase === 'result' ? 'the match is over' : `hole ${w.hole} of 3`, dollars(st.money));
  const teams = () => [[w.teamA, 34, COL.cyan, 'A'], [w.teamB, 380, COL.pink, 'B']].forEach(([team, left, color, side]) => {
    const { x, y, w: wide } = UI.at(left, 60, 336, 120), step = FLOW.on ? 96 : 66; rect(x, y, wide, 120, 'rgba(255,255,255,.05)', 8, w.betOn === side ? '#fff' : color, w.betOn === side ? 2.5 : 1.5); small(team.name, x + 14, y + 18, 23, color); txt(String(team.score), x + wide - 30, y + 22, 24, color, true);
    team.ids.forEach((id, i) => { const who = ARCHETYPE_STATS[id]; drawFaceOf(id, x + 14 + i * step, y + 38, 50); small(who.name.split(' ')[1] || who.name, x + 39 + i * step, y + 101, 16, COL.pale, 'center'); });
  });
  // In the column the match comes first, as wide as the column is. The words in it keep their size.
  const k = FLOW.on ? LARGE.wide / F.w : 1; X.save(); if (FLOW.on) { X.translate(0, UI.take(F.h * k)); X.scale(k, k); X.translate(-F.x, -F.y); } else teams();
  const world = getWorld(), sky = loadSprite(GolfCourse.STYLES[world.id].sky), [light] = GolfCourse.STYLES[world.id].fairway; X.save(); roundRectPath(X, F.x, F.y, F.w, F.h, 8); X.clip();
  X.fillStyle = world.sky[1]; X.fillRect(F.x, F.y, F.w, F.h); if (sky.complete && sky.naturalWidth) drawCover(sky, F.x, F.y, F.w, F.h); X.fillStyle = light; X.beginPath(); X.ellipse(F.x + F.w / 2, F.turf + 130, F.w * 0.75, 142, 0, 0, 7); X.fill();
  X.fillStyle = GolfCourse.STYLES[world.id].green[0]; X.beginPath(); X.ellipse(F.pin, F.turf + 6, 84, 11, 0, 0, 7); X.fill(); X.fillStyle = '#14240f'; X.beginPath(); X.ellipse(F.pin, F.turf, 7, 2.6, 0, 0, 7); X.fill(); GolfArt.flag(X, F.pin, F.turf, 62, st.time);
  if (w.phase === 'sim') {
    const now = Math.min(1, w.act), team = now ? w.teamB : w.teamA, id = team.ids[(w.hole - 1) % 4], hop = w.act < 2 && w.t < F.swing ? Math.sin(w.t / F.swing * Math.PI) * 16 : 0; if (w.act < 2) drawFaceOf(id, F.tee - 40, F.turf - 52 - hop, 48, now ? COL.pink : COL.cyan);
    [0, 1].forEach(i => { if (w.act < i) return; const b = watchBall(w, i), high = F.turf - 4 - b.y; X.fillStyle = 'rgba(0,0,0,.35)'; X.beginPath(); X.ellipse(b.x, F.turf, 6, 2.2, 0, 0, 7); X.fill(); X.fillStyle = '#160c26'; X.beginPath(); X.arc(b.x, b.y, 7, 0, 7); X.fill(); X.fillStyle = i ? '#ff8fc7' : '#9fe8ff'; X.beginPath(); X.arc(b.x, b.y, 5.6, 0, 7); X.fill(); if (b.k === 1 && high < 1) small(`${Math.round(w.lands[i].far / 5)} ft`, b.x, F.turf + (k < 1 ? 14 + i * 20 : 20 + i * 15), 17 / k, i ? '#ff8fc7' : '#9fe8ff', 'center', true); });
  }
  X.restore(); rect(F.x, F.y, F.w, F.h, 'rgba(0,0,0,0)', 8, 'rgba(255,255,255,.3)', 1.5); X.restore(); UI.text(w.commentary, W / 2, 410, 21, 660, COL.gold, 'center', 2);
  if (betting) {
    [['A', 34, COL.cyan], ['B', 380, COL.pink]].forEach(([side, left, color], row) => { if (FLOW.on) UI.line(`On ${(side === 'A' ? w.teamA : w.teamB).name}`, 0, 0, 20, color); [500, 1000].forEach((base, i) => { const stake = Math.round(base * purseScale() / 100) * 100, { x, y, w: wide } = UI.at(left + i * 172, 440, 164, 48, 8); UI.button(x, y, wide, 48, dollars(stake), () => placeWatchBet(stake, side), { px: 24, color, off: st.money <= stake, hint: `brings ${dollars(Math.round(stake * watchPays(side) / 10) * 10)}`, key: String(row * 2 + i + 1) }); }); });
    UI.foot(34, 502, 190, 32, 'JUST WATCH', () => placeWatchBet(0, null), { px: 21, color: COL.pale, key: ' |Enter' });
  } else if (w.phase === 'sim') UI.foot(W / 2 - 90, 444, 180, 38, 'SKIP TO THE END', skipWatch, { px: 21, key: ' |Enter', color: COL.cyan });
  else UI.foot(W / 2 - 90, 444, 180, 38, 'ANOTHER MATCH', () => { createWatchMatch(); playClick(); }, { px: 22, on: true, key: ' |Enter', color: COL.grn });
  if (FLOW.on) teams(); backButton();
}

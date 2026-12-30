/**
 * SkyDisorder golf — the numbers on top of the picture: the strip, the little map, the wind, the meter, and the cards
 * before and after a hole. Only reads the game; what a button does is written beside the button.
 * With LARGE TEXT each part of the numbers is drawn larger, from a corner of its own (part), and a card is a column that scrolls.
 */
const GolfHud = (() => {
  const { METER } = GolfRound, DIM = COL.mute, PALE = COL.pale, LINE = COL.line;
  const yards = (m) => Math.round(m / GolfFlight.YD), feet = (m) => Math.max(1, Math.round(m / 0.3048)), toPar = (n) => (n === 0 ? 'EVEN' : n > 0 ? `+${n}` : `−${-n}`);

  /** A picture in a square. Whole figures are cut to head and shoulders. */
  function face(img, x, y, s, edge = LINE) {
    rect(x, y, s, s, 'rgba(255,255,255,.09)', 5); if (img && img.complete && img.naturalWidth) {
      const w = img.naturalWidth, h = img.naturalHeight, side = h > w * 1.2 ? Math.min(w, h * 0.42) : Math.min(w, h); X.save(); roundRectPath(X, x + 1, y + 1, s - 2, s - 2, 5); X.clip(); X.drawImage(img, (w - side) / 2, 0, side, side, x, y, s, s); X.restore();
    }
    rect(x, y, s, s, 'rgba(0,0,0,0)', 5, edge, 1.5);
  }
  function bar(x, y, w, share, color, h = 6) { rect(x, y, w, h, 'rgba(255,255,255,.14)', 3); if (share > 0.01) rect(x, y, w * clamp(share, 0, 1), h, color, 3); }
  const health = (v) => (v > 50 ? COL.grn : v > 22 ? COL.ora : COL.red);

  // ── the little map ───────────────────────────────────────────────────────────────────────
  /** Painted once a hole: the whole hole, and the green with arrows that point downhill. */
  function maps(hole) {
    let lo = 0, hi = 0; for (let s = 0; s <= hole.metres; s += 10) { const { x } = hole.along(s); lo = Math.min(lo, x); hi = Math.max(hi, x); } const last = hole.along(hole.metres).y;
    const sheet = (box, wide, high) => { const k = Math.min(wide / box.w, high / box.h), w = box.w * k, h = box.h * k; return { box, k, w, h, canvas: GolfMap.paint(hole, box, Math.round(w * 2), Math.round(h * 2), { shade: true, trees: true }) }; };
    const whole = sheet({ x: lo - 36, y: -20, w: hi - lo + 72, h: last + 48 }, 92, 300), n = hole.green, r = Math.max(n.rx, n.ry) + 7, green = sheet({ x: n.x - r, y: n.y - r, w: r * 2, h: r * 2 }, 128, 128);
    const c = green.canvas.getContext('2d'), s = {}, k = green.k * 2; if (c) { c.lineWidth = 2.4; c.lineCap = 'round'; for (let y = n.y - r; y < n.y + r; y += 2.7) for (let x = n.x - r; x < n.x + r; x += 2.7) { if (hole.outside(n, x, y) > -1) continue; hole.slopeAt(x, y, s); const steep = Math.hypot(s.x, s.y); if (steep < 0.006) continue; const l = clamp(steep * 42, 0.5, 1.9) * k, dx = -s.x / steep, dy = s.y / steep, px = (x - green.box.x) * k, py = (green.box.y + green.box.h - y) * k; c.strokeStyle = steep > 0.03 ? 'rgba(255,90,60,.95)' : steep > 0.017 ? 'rgba(255,235,90,.95)' : 'rgba(255,255,255,.8)'; c.beginPath(); c.moveTo(px - dx * l / 2, py - dy * l / 2); c.lineTo(px + dx * l / 2, py + dy * l / 2); c.lineTo(px + dx * l / 2 - (dx - dy) * 4.5, py + dy * l / 2 - (dy + dx) * 4.5); c.moveTo(px + dx * l / 2, py + dy * l / 2); c.lineTo(px + dx * l / 2 - (dx + dy) * 4.5, py + dy * l / 2 - (dy - dx) * 4.5); c.stroke(); } }
    return { whole, green };
  }
  function map(self) {
    const { round } = self, near = round.putting || (round.phase === 'flight' && round.fly.club.putter), m = near ? self.maps.green : self.maps.whole, show = () => showMap(self, m, near);
    if (large()) UI.grow(W - 10, 80, W - 10, 120, show, Math.min(1, 256 / m.h)); else show();                                  // between the four buttons and the rival
  }
  function showMap(self, m, near) {
    const { round, rival, hole } = self, x0 = W - 10 - m.w, y0 = 80, { box, k } = m, at = (x, y) => [x0 + clamp((x - box.x) * k, 1, m.w - 1), y0 + clamp((box.y + box.h - y) * k, 1, m.h - 1)];
    plate(x0 - 5, y0 - 5, m.w + 10, m.h + 10); X.drawImage(m.canvas, x0, y0, m.w, m.h); X.save(); X.beginPath(); X.rect(x0, y0, m.w, m.h); X.clip();
    if (!near) { X.strokeStyle = 'rgba(255,255,255,.5)'; X.lineWidth = 1.2; for (const s of round.shots) { if (!s.from) continue; const [a, b] = at(s.from.x, s.from.y), [c, d] = at(s.to.x, s.to.y); X.beginPath(); X.moveTo(a, b); X.lineTo(c, d); X.stroke(); } }
    const [px, py] = at(hole.pin.x, hole.pin.y), p = round.where(), [bx, by] = at(p.x, p.y);
    if (round.phase === 'ready' || round.phase === 'power' || round.phase === 'timing') {
      const to = round.plan.land || round.plan.end, [lx, ly] = at(to.x, to.y); X.setLineDash([4, 3]); X.strokeStyle = '#fff36b'; X.lineWidth = 1.6; X.beginPath(); X.moveTo(bx, by);
      const { path } = round.plan, till = near ? Infinity : round.bend ? Math.hypot(to.x - p.x, to.y - p.y) : 0; for (let i = 0; i < path.length && Math.hypot(path[i] - p.x, path[i + 1] - p.y) < till; i += 24) X.lineTo(...at(path[i], path[i + 1])); X.lineTo(lx, ly); X.stroke(); X.setLineDash([]); X.beginPath(); X.arc(lx, ly, near ? 3 : 4.5, 0, 7); X.stroke();
    }
    const spot = (a, b, r, color) => { X.fillStyle = '#160c26'; X.beginPath(); X.arc(a, b, r + 1.3, 0, 7); X.fill(); X.fillStyle = color; X.beginPath(); X.arc(a, b, r, 0, 7); X.fill(); };
    const n = rival && rival.spots ? Math.min(round.shots.length, rival.spots.length) : 0; if (n && rival.spots[n - 1].lie !== 'cup') spot(...at(rival.spots[n - 1].to.x, rival.spots[n - 1].to.y), 2.6, '#ff4b55'); spot(bx, by, 3.2, '#fff');
    X.strokeStyle = '#160c26'; X.lineWidth = 3; X.beginPath(); X.moveTo(px, py); X.lineTo(px, py - 12); X.stroke(); X.strokeStyle = '#fff'; X.lineWidth = 1.3; X.stroke(); X.fillStyle = '#ff3b4e'; X.beginPath(); X.moveTo(px, py - 12); X.lineTo(px + 8, py - 9); X.lineTo(px, py - 6); X.fill(); X.restore();
    if (near) { if (large()) ['ARROWS RUN', 'DOWNHILL'].forEach((t, i) => small(t, x0 + m.w / 2, y0 + m.h + 18 + i * 19, 21, DIM, 'center', true)); else small('ARROWS RUN DOWNHILL', x0 + m.w / 2, y0 + m.h + 14, 14, DIM, 'center', true); }
    if (round.phase === 'ready' && !self.look) UI.area(x0, y0, m.w, m.h, (mx, my) => { round.aimAt(box.x + (mx - x0) / k, box.y + box.h - (my - y0) / k); GolfSound.play('tick', { rate: 1.4 }); });
  }

  // ── strip, wind, club, meter ─────────────────────────────────────────────────────────────
  /** A part of the numbers: as given, or with LARGE TEXT larger, so that its point ox, oy lies on x, y. */
  const part = (ox, oy, x, y, run) => { if (large()) UI.grow(ox, oy, x, y, run); else run(); };
  function strikes(x, y) { for (let i = 0; i < st.maxStrikes; i++) { const cx = x - i * 17, on = i < st.strikes; X.fillStyle = on ? COL.red : 'rgba(255,255,255,.16)'; X.beginPath(); X.arc(cx, y, 6.5, 0, 7); X.fill(); X.strokeStyle = on ? '#fff' : 'rgba(255,255,255,.35)'; X.lineWidth = 1.6; X.beginPath(); if (on) { X.moveTo(cx - 3, y - 3); X.lineTo(cx + 3, y + 3); X.moveTo(cx + 3, y - 3); X.lineTo(cx - 3, y + 3); } else X.arc(cx, y, 6.5, 0, 7); X.stroke(); } }
  function strip(self) {
    const big = large(), wide = big ? W / LARGE.k : W, mid = big ? 296 : W / 2 + 34, { hole, round } = self, name = hole.bonus ? 'BONUS HOLE' : `HOLE ${hole.number}`; rect(0, 0, wide, 44, 'rgba(12,7,26,.88)'); rect(0, 43, wide, 1.5, 'rgba(255,235,59,.45)');
    small(name, 12, 14, 26, COL.yel); X.font = readFont(26); const w = X.measureText(name).width; small(`PAR ${hole.par}   ${yards(hole.metres)} YD`, 24 + w, 15, 21, '#fff'); small(big ? hole.name : `${getWorld().name}: ${hole.name}`, 12, 33, 17, DIM);
    const n = round.over ? round.over.strokes : round.strokes + (round.phase === 'flight' || round.phase === 'rest' ? 0 : 1); small(round.over ? `IN FOR ${n}` : `SHOT ${Math.max(1, n)}`, mid, 14, 26, '#fff', 'center'); small(`THIS RUN ${toPar(st.toPar || 0)}`, mid, 33, 17, DIM, 'center');
    small(dollars(st.money), wide - 12, 14, 26, st.money > 1500 ? COL.grn : st.money > 600 ? COL.ora : COL.red, 'right'); small('STRIKES', wide - 16 - st.maxStrikes * 17, 33, 16, DIM, 'right'); strikes(wide - 19, 33);
  }
  const LIE = { tee: ['TEE', COL.grn], fairway: ['FAIRWAY', COL.grn], green: ['GREEN', COL.grn], rough: ['ROUGH', COL.yel], ob: ['ROUGH', COL.yel] };
  function weather(self) {
    const { round, hole } = self, a = round.advice(), mph = Math.round(a.wind * Golf.MPH); plate(8, 50, 122, round.putting ? 112 : 158); X.save(); X.translate(36, 82); X.strokeStyle = LINE; X.lineWidth = 1.5; X.beginPath(); X.arc(0, 0, 23, 0, 7); X.stroke();
    if (mph) { X.rotate(Math.atan2(a.cross, a.tail)); const l = 10 + Math.min(11, mph * 0.7); X.fillStyle = mph < 8 ? '#7fe3ff' : mph < 15 ? '#ffe066' : '#ff7a5c'; X.beginPath(); X.moveTo(0, -l); X.lineTo(9, -l + 13); X.lineTo(3.5, -l + 11); X.lineTo(3.5, l); X.lineTo(-3.5, l); X.lineTo(-3.5, -l + 11); X.lineTo(-9, -l + 13); X.closePath(); X.fill(); } X.restore();
    small(mph ? String(mph) : 'NO', 66, 75, 27, '#fff'); if (mph) small('MPH', 66 + String(mph).length * 11 + 4, 77, 16, DIM); small(!mph ? 'WIND' : Math.abs(a.tail) > Math.abs(a.cross) ? (a.tail > 0 ? 'BEHIND' : 'AGAINST') : a.cross > 0 ? 'TO RIGHT' : 'TO LEFT', 66, 94, 16, PALE);
    const row = (y, label, value, color) => { small(label, 16, y, 16, DIM); small(value, 123, y, 21, color, 'right'); }; row(121, 'TO PIN', round.putting ? `${feet(a.metres)} FT` : `${yards(a.metres)} YD`, '#fff');
    if (round.putting) { const inches = Math.round(a.rise * 39.37); row(144, inches ? (inches > 0 ? 'UPHILL' : 'DOWNHILL') : 'LEVEL', inches ? `${Math.abs(inches)} IN` : '', inches > 0 ? COL.ora : COL.cyan); return; }
    const up = Math.round(a.rise / 0.3048), lie = round.ball.lie; row(143, 'PLAYS', `${yards(Math.max(1, a.plays))} YD`, COL.cyan); row(165, up >= 0 ? 'UPHILL' : 'DOWNHILL', `${Math.abs(up)} FT`, PALE); const [name, color] = lie === 'sand' ? [hole.style.sand.split(' ')[0], COL.ora] : LIE[lie] || LIE.rough; row(187, 'LIE', name, color);
  }
  function clubs(self) {
    const { round: r, hole } = self, ready = r.phase === 'ready' && !self.look, c = r.club, lie = (GolfFlight.LIES[r.ball.lie] || GolfFlight.LIES.rough)(c); plate(8, 490, 134, 62);
    small(c.name, 75, 510, c.name.length > 8 ? 17 : 23, '#fff', 'center'); small(c.putter ? `TO ${feet(r.range)} FT` : `${yards(GolfFlight.fullDistance(c, 12, r.loft, r.bend * GolfRound.BEND) * lie * r.mods.far)} YD`, 75, 533, 19, c.putter ? COL.cyan : lie < 1 ? COL.ora : COL.cyan, 'center');
    const green = GolfRound.onGreen(hole, r.ball) && c.putter; UI.button(12, 496, 24, 50, '<', () => self.club(-1), { off: !ready || (green ? r.rangeNo === 0 : r.clubNo === 0), px: 24 }); UI.button(114, 496, 24, 50, '>', () => self.club(1), { off: !ready || (green ? r.rangeNo === GolfFlight.PUTTS.length - 1 : r.clubNo === GolfFlight.CLUBS.length - 1), px: 24 });
  }
  const M = { x: 162, w: 426, y: 512, h: 20 }, at = (p) => M.x + (p - METER.late) / (METER.top - METER.late) * M.w;
  function meter(self) {
    const r = self.round, { phase } = r, live = phase === 'power' || phase === 'timing', lit = phase === 'power' ? r.pos : phase === 'timing' || (phase === 'flight' && self.since < 1.6) ? (r.fly ? r.fly.power : r.power) : 0, faint = st.settings.contrast ? 0.36 : 0.17; M.w = large() ? 186 : 426; plate(150, 490, M.w + 24, 62);
    for (let i = 0; i < 22; i++) { const a = i / 20, x = at(a), on = lit > a + 0.012, color = a >= 0.999 ? '#ff4b3a' : a > 0.74 ? '#ffb52e' : a > 0.4 ? '#ffe066' : '#5fe08a'; X.globalAlpha = on ? (phase === 'timing' ? 0.55 : 1) : faint; rect(x + 1, M.y, at(a + 0.05) - x - 2, M.h, color, 2); } X.globalAlpha = 1;
    if (!r.mods.steady) { const good = (METER.good + METER.sweet) * r.wide, best = METER.sweet * r.wide; rect(at(-good), M.y - 4, at(good) - at(-good), M.h + 8, 'rgba(74,222,128,.42)', 3, '#4ade80', 1.5); rect(at(-best), M.y - 4, at(best) - at(-best), M.h + 8, '#fff', 2); }
    const plan = r.plan; if (plan && phase !== 'flight' && phase !== 'rest' && phase !== 'over') { const x = at(Math.min(plan.power, METER.top)); X.fillStyle = '#fff36b'; X.beginPath(); X.moveTo(x, M.y - 1); X.lineTo(x - 7, M.y - 11); X.lineTo(x + 7, M.y - 11); X.fill(); rect(x - 1, M.y - 1, 2, M.h + 2, '#fff36b'); if (plan.short) small('MAX', x, M.y + M.h + 11, 15, COL.ora, 'center'); }
    for (const [p, t] of [[0.5, '50'], [1, '100%']]) if (!(plan && plan.short && p === 1)) small(t, at(p), M.y + M.h + 11, 15, DIM, 'center'); small(r.mods.hold ? (large() ? 'HOLD' : 'HOLD TO SWING') : r.mods.steady ? (large() ? 'STEADY' : 'STEADY SWING') : 'HIT HERE', at(0) - (r.mods.steady ? 16 : 24), M.y + M.h + 11, 15, r.mods.steady ? DIM : '#7be0a0');
    if (live || (phase === 'flight' && self.since < 1.6)) { const x = at(live ? r.pos : r.pos); rect(x - 2, M.y - 8, 4, M.h + 16, '#fff', 2, '#160c26', 1); }
  }
  /** An arrow made of strokes, for signs that the letters do not have. */
  function arrow(x, y, dx, dy, s, color) { const l = Math.hypot(dx, dy), a = dx / l * s, b = dy / l * s; X.strokeStyle = color; X.lineWidth = 2.4; X.lineCap = X.lineJoin = 'round'; X.beginPath(); X.moveTo(x - a, y - b); X.lineTo(x + a, y + b); X.moveTo(x + a - (a - b) * 0.8, y + b - (b + a) * 0.8); X.lineTo(x + a, y + b); X.lineTo(x + a - (a + b) * 0.8, y + b - (b - a) * 0.8); X.stroke(); }
  /**
   * How the ball is asked to fly: left and right a draw or a fade, up and down its height. With LARGE TEXT its name and four arrows. It goes for one shot.
   * Not on the green, not while the ball flies, and not on the first hole of all, where there is enough to learn. While the meter runs it only shows what was called.
   * On a phone held sideways its buttons are about 25 px, a little over the 24 that WCAG 2.2 asks for.
   */
  function pad(self) {
    const r = self.round, { bend, loft } = r.shape, ready = r.phase === 'ready', name = GolfRound.called(r.shape), grey = '#6b6478', v = UI.view; self.guard = null; if (r.putting || self.look || !(ready || r.phase === 'power' || r.phase === 'timing') || !st.totalHolesCleared) return;
    self.guard = v ? { x: 8 * v.k + v.dx, y: 214 * v.k + v.dy, w: 122 * v.k, h: 45 * v.k } : { x: 8, y: 214, w: 122, h: 166 };      // a tap between its buttons, or on one that is off, is not a tap on the course behind it
    if (large()) {
      plate(8, 214, 122, 45); small(name, 69, 224, 18, bend || loft ? COL.cyan : '#fff', 'center');
      [[-1, 0], [1, 0], [0, 1], [0, -1]].forEach(([dx, up], i) => { const x = 12 + i * 29.3, off = !ready || Math.abs(bend + dx) > 1 || Math.abs(loft + up) > 1; UI.button(x, 233, 26, 24, '', () => self.form(bend + dx, loft + up), { off }); arrow(x + 13, 245, dx, -up, 5, off ? grey : inkOf(COL.yel)); }); return;
    }
    plate(8, 214, 122, 166); small('SHOT', 16, 228, 16, DIM); small(name, 123, 228, 20, bend || loft ? COL.cyan : '#fff', 'right');
    for (const up of [1, 0, -1]) for (const dx of [-1, 0, 1]) {
      const x = 51 + dx * 39, y = 281 - up * 41, on = dx === bend && up === loft, off = !ready && !on, ink = on ? '#140a24' : off ? grey : inkOf(COL.yel); UI.button(x, y, 36, 38, up && dx ? '' : up ? (up > 0 ? 'HIGH' : 'LOW') : dx ? (dx < 0 ? 'DRAW' : 'FADE') : '', () => self.form(dx, up), { on, off, px: 18 });
      if (up && dx) arrow(x + 18, y + 19, dx, -up, 5.5, ink); else if (!up && !dx) { X.fillStyle = ink; X.beginPath(); X.arc(x + 18, y + 19, 4.5, 0, 7); X.fill(); }
    }
    small(bend ? (bend < 0 ? 'BENDS LEFT' : 'BENDS RIGHT') : loft > 0 ? 'STOPS SOON' : loft < 0 ? 'UNDER THE WIND' : self.touch ? 'TAP TO BEND IT' : 'KEYS Q E R F', 69, 371, 16, PALE, 'center');
  }
  /** While it flies: how far it is by now, and how high. */
  function flying(self) {
    const r = self.round, f = r.fly; if (r.phase !== 'flight' || !f || f.club.putter) return; const p = r.where(), up = Math.max(0, p.z - self.hole.heightAt(p.x, p.y)) / 0.3048;
    small(`${yards(Math.hypot(p.x - f.from.x, p.y - f.from.y))} YD${up >= 3 ? `   ${Math.round(up)} FT HIGH` : ''}`, 375, 444, 24, '#fff', 'center', true);
  }
  /** How the ball was hit, for a moment. */
  function verdict(self) {
    const v = self.verdict; if (!v || v.t >= 1.6) return; const [text, color] = { perfect: ['PERFECT', COL.gold], good: ['GOOD', COL.grn], early: ['EARLY: IT HOOKS LEFT', COL.ora], late: ['LATE: IT SLICES RIGHT', COL.ora], off: ['OFF LINE', COL.ora] }[v.word]; X.globalAlpha = clamp((1.6 - v.t) * 3, 0, 1); small(text, 375, 474 - v.t * 5, 27, color, 'center', true); X.globalAlpha = 1;
  }
  /** What the one button says. HELD: the same with HOLD TO SWING. */
  const DO = { ready: 'SWING', power: 'STOP', timing: 'HIT', flight: 'FASTER', rest: 'GO ON', over: '' }, HELD = { ready: 'HOLD', power: 'LET GO' };
  function controls(self) {
    const r = self.round, ready = r.phase === 'ready'; part(8, 490, 8, 459, () => clubs(self)); part(150, 490, 217, 459, () => meter(self)); part(375, 474, 375, 366, () => verdict(self)); part(375, 444, 375, 320, () => flying(self));
    part(608, 490, 541, 459, () => UI.button(608, 490, 134, 62, self.look ? 'BACK' : (r.mods.hold && HELD[r.phase]) || DO[r.phase] || 'SWING', () => self.press(), { on: ready || r.phase === 'power' || r.phase === 'timing', color: r.phase === 'timing' ? '#4ade80' : COL.yel, px: 30, hint: self.touch ? '' : 'SPACE', pulse: ready && !st.totalHolesCleared && !r.strokes }));
    if (ready && !self.look) { part(150, 454, 217, 408, () => UI.button(150, 454, 46, 30, '<', () => self.turn(-1), { px: 22 })); part(600, 454, 533, 408, () => UI.button(554, 454, 46, 30, '>', () => self.turn(1), { px: 22 })); }
    part(8, 440, 8, 386, () => golfer()); part(742, 440, 742, 386, () => rivalPlate(self)); part(8, 214, 8, 315, () => pad(self));
  }
  function golfer() {
    const id = st.roster[0], who = ARCHETYPE_STATS[id], team = st.teamStats[id]; if (!who || !team) return; plate(8, 440, 134, 46); face(faceOf(id), 12, 444, 38, who.accent); small(who.name.split(' ')[1] || who.name, 56, 455, 18, '#fff'); bar(56, 466, 78, team.stamina / 100, health(team.stamina), 5); bar(56, 475, 78, team.morale / 100, COL.cyan, 5);
  }
  function rivalPlate({ rival, round: r }) {
    if (!rival) return; const n = Math.min(r.shots.length, rival.spots.length), s = n ? rival.spots[n - 1] : null; plate(608, 440, 134, 46); face(getPortrait(rival.who), 612, 444, 38, '#ff4b55'); small(rival.short, 656, 455, 18, '#ff9aa0'); small(!s ? 'WAITS' : s.lie === 'cup' || n === rival.spots.length ? `IN FOR ${rival.strokes}` : s.lie === 'green' ? `ON IN ${s.strokes}` : `${s.strokes} SHOT${s.strokes > 1 ? 'S' : ''}`, 656, 473, 18, PALE);
  }
  function corner(self) {
    const items = [['VIEW', 'V', () => self.fly()], ['FIRM', 'C', () => { self.panel = 'firm'; playClick(); }], ['LEDGER', 'L', () => { st.ledgerOverlayOpen = true; playClick(); }], ['II', '', () => pauseGame()]]; let x = W - 8; for (let i = items.length - 1; i >= 0; i--) { const [label, key, act] = items[i], w = label.length * 9 + 14; x -= w; UI.button(x, 48, w, 22, label, act, { px: 18, key: key.toLowerCase(), color: DIM }); x -= 4; }
  }
  /** After the first hole: which shape gets past what stands in the way, and once a word about the pad. */
  const shapeHint = (r) => (r.phase !== 'ready' || r.putting ? '' : r.tip ? `In the way! A ${GolfRound.called(r.tip).toLowerCase()}${r.tip.bend ? '' : ' shot'} gets past it` : r.plan && r.plan.tree && !r.ways ? 'In the way! Aim beside it' : st.totalHolesCleared === 1 && !r.strokes && !r.bend && !r.loft ? 'New: the pad on the left bends the ball' : '');
  /** The first hole explains itself: three short lines, each when it is needed. */
  function hint(self) {
    const r = self.round, { hold } = r.mods; if (self.look || self.held) return ''; if (st.totalHolesCleared) return shapeHint(r); const key = self.touch ? 'Tap' : 'SPACE';
    if (hold && r.phase === 'ready' && !r.strokes) return self.touch ? 'Press HOLD and keep it down' : 'Press SPACE and keep it down'; if (hold && r.phase === 'power' && r.strokes < 2) return 'Let go at the yellow mark';
    if (r.phase === 'ready' && !r.strokes) return self.touch ? 'Tap SWING to begin' : 'SPACE starts the swing'; if (r.phase === 'power' && r.strokes < 2) return `${key} again at the yellow mark`; if (r.phase === 'timing' && r.strokes < 2) return `${key} once more in the green zone`;
    if (r.phase === 'ready' && r.putting) return 'Turn until the dots run into the hole'; if (r.phase === 'ready') return self.touch ? 'Drag to aim. The wind moves the ball' : 'Left and right aim. The wind moves the ball'; return '';
  }
  /** With LARGE TEXT words stand in the middle, between the weather and the map, in as many lines as they need: a plate under the strip, or a word and a line under it. */
  const MIDDLE = { x: 396, wide: 258 };
  function note(text, px, color, edge) { const lines = smallLines(text, px, MIDDLE.wide - 14), step = px * 0.92, high = lines.length * step + 12; UI.grow(0, 0, MIDDLE.x, 114, () => { plate(-MIDDLE.wide / 2, 0, MIDDLE.wide, high, edge); lines.forEach((t, i) => small(t, 0, 6 + (i + 0.5) * step, px, color, 'center')); }); return 114 + high * LARGE.k; }
  function shout(text, px, color, sub, low) { let y = px / 2; for (const t of wrapLines(text, Math.floor(MIDDLE.wide / px))) { txt(t, 0, y, px, color); y += px + 5; } if (sub) smallLines(sub, low, MIDDLE.wide).forEach((t, i) => small(t, 0, y + 8 + i * low * 0.92, low, '#fff', 'center', true)); }
  /** With LARGE TEXT there is room for one thing at a time in the middle: what has just happened goes first, and a hint waits until that is gone (free). */
  function words(self) {
    const big = large(), free = !(self.toast || self.word), h = hint(self); self.noted = 0;      // noted: how far down it reaches, for what else stands in the picture
    if (h) { if (big) { if (free) self.noted = note(h, 22, COL.yel, COL.yel); } else { const w = h.length * 9 + 36; self.noted = 106; plate(W / 2 - w / 2 - 6, 78, w, 28, COL.yel); small(h, W / 2 - 6, 92, 22, COL.yel, 'center'); } }
    const cost = !h && self.round.phase === 'ready' && !self.look ? feudText(computeCrisisDebuff()) : '', edge = 'rgba(255,90,80,.6)'; if (cost) { if (big) { if (free) self.noted = note('A feud costs thee: see FIRM', 20, '#ff9a94', edge); } else { const n = Math.min(2, wrapLines(cost, Math.floor(376 / (17 * readWide))).length); self.noted = 58 + n * 16; plate(134, 50, 392, 8 + n * 16, edge); smallWrap(cost, 330, 62, 17, 376, '#ff9a94', 'center', 2); } }
    const low = BAND.down ? Math.max(0, BAND.down - (big ? 116 : 138)) : 0; X.save(); X.translate(0, low);                  // a long message pushes the words down
    const t = self.toast; if (t && !self.word) { const k = Math.min(1, t.t * 8, (t.life - t.t) * 5), px = t.text.length > 22 ? 13 : 17; X.save(); X.globalAlpha = clamp(k, 0, 1); if (big) UI.grow(0, 0, MIDDLE.x, 126, () => shout(t.text, px, t.color, t.sub, 23)); else { txt(t.text, W / 2 - 6, 158 - (1 - k) * 8, px, t.color); if (t.sub) small(t.sub, W / 2 - 6, 184, 23, '#fff', 'center', true); } X.restore(); }
    const w = self.word; if (w) { const k = Math.min(1, w.t * 5), pop = 1 + Math.pow(1 - k, 2) * 1.6; X.save(); X.globalAlpha = clamp(Math.min(k, (2.4 - w.t) * 4), 0, 1); if (big) { X.translate(MIDDLE.x, 150); X.scale(pop * LARGE.k, pop * LARGE.k); shout(w.text, 24, w.color, w.sub, 26); } else { X.translate(W / 2, 176); X.scale(pop, pop); txt(w.text, 0, 0, w.text.length > 11 ? 24 : 32, w.color); if (w.sub) small(w.sub, 0, 36, 26, '#fff', 'center', true); } X.restore(); } X.restore();
  }

  // ── cards ────────────────────────────────────────────────────────────────────────────────
  function top() { UI.begin(); rect(0, 0, W, H, 'rgba(8,4,20,.5)'); }
  /** The frame of a card with LARGE TEXT. */
  function largeCard(title, color, size = 18) { plate(3, 3, W - 6, H - 6, color, 'rgba(12,7,26,.95)', 10); largeHead(title, color, size); }
  function holeCard(self) {
    const { plan, step } = self, ready = step >= Golf.READY, world = getWorld(), g = st.golf, r = RIVALS[world.id] || RIVALS[1], x = 24, first = !st.totalHolesCleared, owns = (id) => st.powerups.some(p => p.id === id && p.owned), skip = owns('skip'), warm = !first && !g.warm && !g.keep && (skip || !st.settings.skipGames);
    const name = plan.bonus ? 'BONUS' : `HOLE ${g.number}`, length = `PAR ${getHolePar()}    ${yards(plan.metres)} YARDS`, lead = first ? 'THY RIVAL' : 'RIVAL', a = ready && self.round.advice(), wind = a && (a.wind < 0.2 ? 'No wind today' : `Wind ${Math.round(a.wind * Golf.MPH)} mph`), mowing = 'MOWING THE GREENS' + '.'.repeat(1 + Math.floor(self.clock * 4) % 3);
    const notes = []; if (g.still) notes.push('Umbrella is up: no wind on this hole'); if (g.sharp) notes.push('Accuracy Boost: a wider green zone'); if (owns('mulligan')) notes.push('Mulligan Memo is in the bag'); if (st.strikes) notes.push(`${st.strikes} of ${st.maxStrikes} strikes. A birdie takes one back`);
    if (first) notes.push(`${st.maxStrikes} holes at triple bogey end the run`); if (g.warm) notes.push(`Warm-up: ${warmupText(g)}`); const tint = (i) => (i || !first ? PALE : COL.ora), news = DIALOGUE.loading[(g.number * 7 + world.id * 5 + st.totalHolesCleared) % DIALOGUE.loading.length];
    if (large()) {
      largeCard(plan.bonus ? 'BONUS HOLE' : `${name} OF ${world.holes}`, COL.yel, 20); UI.line(plan.name, 0, 0, 32, '#fff', 'center'); UI.line(length, 0, 0, 25, COL.cyan, 'center'); const y = UI.take(22) + 11; if (ready) small(wind, LARGE.wide / 2, y, 21, PALE, 'center'); else { small(mowing, 0, y, 22, COL.yel); bar(190, y - 4, LARGE.wide - 190, self.share, COL.yel, 8); }
      UI.beside(getPortrait(r.who), '#ff4b55', [[lead, 17, DIM], [r.who, 22, '#ff9aa0'], [`"${r.hello}"`, 19, PALE]], 70); notes.slice(0, 3).forEach((t, i) => UI.line(t, 0, 0, 20, tint(i))); if (warm) UI.line(skip ? 'The token: 6% more distance, and no warm-up.' : 'A warm-up helps the first shot, or hurts it.', 0, 0, 20, COL.cyan); UI.line(`World ${world.id}, ${world.name}. ${news}`, 0, 0, 18, DIM);
    } else {
      plate(x, 62, 336, 432, COL.yel, 'rgba(12,7,26,.93)', 10); small(`WORLD ${world.id}  ${world.name.toUpperCase()}`, x + 18, 84, 18, DIM); txt(name, x + 18, 116, 24, COL.yel, true, 'left'); if (!plan.bonus) small(`OF ${world.holes}`, x + 180, 120, 22, DIM); small(plan.name, x + 18, 150, 32, '#fff');
      small(length, x + 18, 180, 25, COL.cyan); if (ready) small(wind, x + 18, 204, 21, PALE); rect(x + 16, 222, 304, 1, LINE);
      face(getPortrait(r.who), x + 18, 236, 70, '#ff4b55'); small(lead, x + 100, 246, 16, DIM); small(r.who, x + 100, 264, 22, '#ff9aa0'); smallWrap(`"${r.hello}"`, x + 100, 285, 19, 222, PALE, 'left', 3); notes.slice(0, 3).forEach((t, i) => small(t, x + 18, 338 + i * 20, 19, tint(i)));
      const rows = Math.min(2, wrapLines(news, Math.floor(676 / (18 * readWide))).length); plate(24, 504, W - 48, 14 + rows * 17); smallWrap(news, W / 2, 519, 18, 676, PALE, 'center', 2, 17); if (!ready) { small(mowing, x + 18, 438, 24, COL.yel); bar(x + 18, 458, 300, self.share, COL.yel); }
    }
    if (!ready) return; const key = self.touch ? '' : 'SPACE'; UI.foot(x + 18, 416, warm ? 158 : 300, 58, 'TEE OFF', () => self.go(), { on: true, px: warm ? 30 : 32, key: ' |Enter', hint: key });
    if (warm) UI.foot(x + 186, 416, 132, 58, skip ? 'USE TOKEN' : 'WARM-UP', () => startWarmup(), { px: 24, key: 'm', color: COL.cyan, hint: skip ? '+6% distance' : 'M: helps or hurts' });
  }
  function resultCard(self) {
    const r = self.result, o = r.golf, x = 118, w = 514, slide = 1 - Math.min(1, self.since * 5), v = r.rival, took = `${v.who} took ${v.strokes}`, sum = `${o.strokes} strokes on a par ${o.par}   ${o.putts} putt${o.putts === 1 ? '' : 's'}   this run ${toPar(st.toPar || 0).toLowerCase()}`;
    const [state, tint] = v.state === 'won' ? ['HOLE WON', COL.grn] : v.state === 'lost' ? ['HOLE LOST', COL.red] : ['HALVED', COL.yel], cash = (row) => (row.value > 0 && !row.total ? '+' : '') + dollars(row.value), color = (row) => (row.value < 0 ? COL.red : row.total ? '#fff' : COL.grn), next = () => UI.foot(W / 2 - 92, 478, 184, 38, 'NEXT', () => self.next(), { on: true, px: 26, key: ' |Enter', hint: '' }); top();
    if (large()) {
      largeCard(r.name, r.color, r.name.length > 11 ? 18 : 22); UI.line(sum, 0, 0, 21, PALE, 'center'); UI.beside(getPortrait(v.who), '#ff4b55', [[took, 21, '#ff9aa0'], [state, 24, tint], [`"${v.line}"`, 18, PALE]], 70);
      for (const row of r.rows) UI.pair(row.label, cash(row), color(row), row.total ? '#fff' : PALE); UI.take(2); for (const s of r.stats) UI.pair(s.label, s.text, s.color); UI.take(2); for (const l of r.lines) UI.line(l.text, 0, 0, 19, l.color); next(); return;
    }
    X.save(); X.translate(0, slide * 24); plate(x, 40, w, 484, r.color, 'rgba(12,7,26,.95)', 10); txt(r.name, W / 2, 74, r.name.length > 11 ? 20 : 26, r.color); small(sum, W / 2, 104, 21, PALE, 'center'); rect(x + 16, 120, w - 32, 62, 'rgba(255,255,255,.06)', 7); face(getPortrait(v.who), x + 22, 125, 52, '#ff4b55');
    small(took, x + 86, 137, 21, '#ff9aa0'); small(state, x + w - 26, 137, 24, tint, 'right'); smallWrap(`"${v.line}"`, x + 86, 156, 17, 404, PALE, 'left', 2, 15);
    r.rows.forEach((row, i) => { const y = 200 + i * 21; small(row.label, x + 24, y, 20, row.total ? '#fff' : PALE); small(cash(row), x + 296, y, row.total ? 24 : 21, color(row), 'right'); });
    r.stats.forEach((s, i) => { const y = 200 + i * 21; small(s.label, x + 322, y, 20, PALE); small(s.text, x + w - 26, y, 21, s.color, 'right'); }); const down = 200 + Math.max(r.rows.length, r.stats.length) * 21 + 2; rect(x + 16, down, w - 32, 1, LINE); let y = down + 16;
    for (const l of r.lines) { const wide = w - 48, lines = wrapLines(l.text, Math.floor(wide / (18 * readWide))); if (y + lines.length * 17 > 470) break; lines.forEach(t => { small(t, x + 24, y, 18, l.color); y += 17; }); y += 5; }
    next(); X.restore();
  }
  /** The world is finished. What does the next one ask for, and what is still missing? */
  function offerCard(self) {
    const big = large(), world = getWorld(), id = world.id + 1, next = WORLDS.find(w => w.id === id); UI.begin(); rect(0, 0, W, H, 'rgba(8,4,20,.35)'); if (big) largeCard('WORLD CLEARED', COL.gold); else { plate(125, 60, 500, 430, COL.gold, 'rgba(12,7,26,.94)', 10); txt('WORLD CLEARED', W / 2, 94, 20, COL.gold); } UI.line(world.name, W / 2, 124, 26, '#fff', 'center'); if (!next) return;
    const open = canEnterWorld(id), need = WORLD_REQUIREMENTS[id], cash = FUNDING_THRESHOLDS[next.fundingReq], rows = [st.funding >= next.fundingReq ? ['Funding round', FUNDING_ROUNDS[st.funding], FUNDING_ROUNDS[next.fundingReq], true] : ['Cash, once', dollars(st.money), dollars(cash), false], ['Reputation', Math.round(st.reputation), need.rep, st.reputation >= need.rep], ['Hype', Math.round(st.hype), need.hype, st.hype >= need.hype], ['Compliance', Math.round(st.compliance), need.compliance, st.compliance >= need.compliance], ['Quarter', st.quarter, need.quarter, st.quarter >= need.quarter]].filter(r => r[2] && r[2] !== '$0');
    const at = big ? [0, 290, 400, 464] : [160, 430, 540, 590], line = (y) => (big ? UI.take(21, 4) + 10 : y); UI.line(`NEXT: WORLD ${id}, ${next.name.toUpperCase()}`, W / 2, 158, 22, COL.cyan, 'center'); const head = line(184); small('HAVE', at[1], head, 17, DIM, 'right'); small('NEED', at[2], head, 17, DIM, 'right');
    rows.forEach(([label, have, want, ok], i) => { const y = line(206 + i * 25); small(label, at[0], y, 22, PALE); small(String(have), at[1], y, 22, ok ? COL.grn : COL.red, 'right'); small(String(want), at[2], y, 22, '#fff', 'right'); small(ok ? 'OK' : 'NO', at[3], y, 22, ok ? COL.grn : COL.red, 'right'); });
    UI.text(open ? need.note : 'Play a bonus hole for the money, or pick a strategy on the world map: strategies move reputation, hype and compliance.', W / 2, 222 + rows.length * 25, 20, 440, open ? COL.gold : COL.ora, 'center', 3);
    const side = big && open ? (x, y, w, h, ...rest) => { const s = UI.at(x, y, w, h); UI.button(s.x, s.y, s.w, h, ...rest); } : UI.foot;                                                   // three buttons in large letters do not fit beside each other
    if (open) UI.foot(160, 400, 430, 34, `ENTER WORLD ${id}`, () => enterWorld(id), { on: true, px: 26, key: ' |Enter' }); side(160, 442, 208, 32, 'BONUS HOLE', () => self.bonusHole(), { px: 22, key: open ? 'b' : ' |Enter|b', on: !open, color: open ? COL.cyan : COL.yel }); side(382, 442, 208, 32, 'WORLD MAP', () => { st.returnTo = 'playing'; playClick(); transitionTo('worldmap'); }, { px: 22, key: 'm', color: COL.cyan });
  }
  /** Everything about the firm that is not needed while swinging, each with a word on what it is. */
  function firm(self) {
    const big = large(), lastPivot = st.pivotHistory && st.pivotHistory.length ? PIVOT_OPTIONS.find(o => o.id === st.pivotHistory[st.pivotHistory.length - 1].id) : null, title = (lastPivot ? lastPivot.name : 'THE FIRM').toUpperCase(), quarter = `Quarter ${st.quarter}: ${st.quarterProgress} of ${st.quarterGoal} holes`, quiet = '#8d83a8'; top();
    if (big) { largeCard(title, COL.cyan, 15); UI.line(quarter, 0, 0, 21, PALE, 'center'); } else { plate(40, 34, W - 80, H - 58, COL.cyan, 'rgba(12,7,26,.96)', 10); txt(title.slice(0, 26), 62, 64, 15, COL.yel, true, 'left'); small(quarter, W - 62, 64, 21, PALE, 'right'); }
    const col = (x, y, label, value, color, what) => { if (big) { UI.pair(label, value, color, '#fff'); UI.line(what, 0, 0, 17, quiet); return; } small(label, x, y, 20, PALE); small(value, x + 300, y, 23, color, 'right'); small(what, x, y + 17, 16, quiet); }, sponsor = getCurrentSponsor(), debt = st.ventureDebt, feud = computeCrisisDebuff();
    [['Cash', dollars(st.money), st.money > 1500 ? COL.grn : COL.ora, 'At zero the run is over'], ['Burn rate', `${dollars(st.burnRate + feud.burnPenalty)} a hole`, COL.ora, 'What every hole costs, good or bad'], ['Runway', `${st.runway} holes`, st.runway > 8 ? COL.grn : COL.red, 'Holes until the money is declared gone'], ['Equity', `${Math.round(st.equity)}%`, st.equity > 50 ? COL.grn : COL.ora, 'What is still thine. Lost holes sell a little'], ['Valuation', dollars(st.valuation), COL.gold, 'What somebody might pay, on a good day'], ['Score', commas(st.score), COL.pink, FUNDING_ROUNDS[st.funding] + ' round']].forEach((r, i) => col(62, 98 + i * 39, ...r));
    [['Reputation', st.reputation, COL.cyan], ['Hype', st.hype, COL.pink], ['Compliance', st.compliance, COL.grn], ['Audit risk', st.auditRisk, st.auditRisk < 40 ? COL.grn : COL.red]].forEach(([label, v, color], i) => { const y = big ? UI.take(20) + 10 : 98 + i * 30, [a, b, wide, c] = big ? [0, 130, 270, LARGE.wide] : [396, 500, 150, 688]; small(label, a, y, 20, PALE); bar(b, y - 4, wide, v / 100, color, 8); small(String(Math.round(v)), c, y, 21, color, 'right'); });
    UI.line(`Sponsor: ${sponsor.name}`, 396, 224, 20, getRarityColor(sponsor.rarity)); UI.line(`${sponsor.rarity === 'legendary' ? '+25%' : sponsor.rarity === 'epic' ? '+15%' : '+5%'} on every purse`, 396, 241, 16, quiet); if (debt && debt.active) UI.line(`Venture debt ${dollars(debt.principal)} at ${(debt.rate * 100).toFixed(0)}%, due Q${debt.dueQuarter}`, 396, 264, 18, COL.ora); else UI.line('No debt. The lenders are worried', 396, 264, 18, quiet);
    const acts = st.activeInitiatives.slice(0, 3); UI.line('STRATEGIES AT WORK', 396, 290, 17, DIM); if (!acts.length) UI.line('None. Pick one on the world map', 396, 308, 18, quiet); acts.forEach((a, i) => UI.line(`${a.title}: ${a.duration} more`, 396, 308 + i * 18, 18, COL.yel)); if (!big) rect(60, 358, W - 120, 1, LINE);
    st.roster.slice(0, 4).forEach((id, i) => { const who = ARCHETYPE_STATS[id], t = st.teamStats[id]; if (!who || !t) return; const { x, y } = UI.at(62 + i * 160, 370, 153, 58); face(faceOf(id), x, y, 46, i ? LINE : COL.yel); small(who.name.split(' ')[1] || who.name, x + 54, y + 10, 19, i ? PALE : COL.yel); bar(x + 54, y + 23, 88, t.stamina / 100, health(t.stamina)); bar(x + 54, y + 34, 88, t.morale / 100, COL.cyan); small(i ? '' : 'swings', x + 54, y + 48, 15, DIM); });
    UI.line('Upper bar: strength. Lower bar: morale. The first of the team swings; set the order on the Bench.', 62, 438, 16, quiet); const feuds = Object.keys(st.ledger).filter(k => st.ledger[k] <= COLLAPSE_THRESHOLD); if (feuds.length) feudNote(`Blood feud: ${feuds.map(k => FACTIONS[k].short).join(', ')}. ${feudText(feud)}`); else UI.line(`Caddy: ${st.caddy.name}. "${getCurrentCaddyTip()}"`, 62, 464, 17, COL.gold);
    UI.foot(W - 178, 484, 118, 34, 'CLOSE', () => { self.panel = ''; playClick(); }, { on: true, px: 23, key: 'c| |Enter', hint: '' }); UI.foot(W - 306, 484, 118, 34, 'PIVOT', () => { self.panel = ''; openPivot(); }, { px: 23, key: 'p', color: COL.pink });
  }
  /** All feuds of the firm: two lines over the whole plate, and what is left of them beside the buttons. */
  function feudNote(text) {
    if (large()) { UI.text(text, 0, 0, 18, 0, COL.red); return; } const px = 17, lines = smallLines(text, px, 628), y = lines.length > 1 ? 455 : 464;
    smallWrap(lines.slice(0, 2).join(' '), 62, y, px, 628, COL.red); if (lines.length > 2) smallWrap(lines.slice(2).join(' '), 62, y + 2 * px * 0.92, px, 372, COL.red, 'left', 3);
  }
  /** What the feuds do to the golf, in plain words. */
  function feudText(f) { const list = []; if (f.meterSpeedPenalty) list.push('faster meter'); if (f.powerMultiplier < 1) list.push(`−${Math.round((1 - f.powerMultiplier) * 35)}% distance`); if (f.anglePenalty) list.push('smaller green zone'); if (f.burnPenalty) list.push(`${dollars(f.burnPenalty)} fine a hole`); return list.length ? `Costs thee: ${list.join(', ')}.` : ''; }
  function board() {
    const msg = st.boardMessage || '', cut = msg.indexOf(':'), who = cut > 0 && cut < 30 ? msg.slice(0, cut) : 'The Board', text = `"${(cut > 0 && cut < 30 ? msg.slice(cut + 1) : msg).trim()}"`, burn = st.boardImpact === 'burn'; top();
    if (large()) { largeCard('BOARD MEETING', COL.gold); UI.beside(getPortrait(who), COL.gold, [[who, 22, '#ffe9a8'], [text, 20, '#fff']]); } else { plate(145, 150, 460, 250, COL.gold, 'rgba(12,7,26,.95)', 10); txt('BOARD MEETING', W / 2, 180, 16, COL.gold); face(getPortrait(who), 165, 204, 84, COL.gold); small(who, 266, 214, 22, '#ffe9a8'); smallWrap(text, 266, 238, 20, 320, '#fff', 'left', 5); }
    UI.line(burn ? 'Burn rate rises by $120 a hole' : 'The board takes 2% of thy equity', W / 2, 338, 21, burn ? COL.ora : COL.red, 'center'); UI.foot(W / 2 - 90, 354, 180, 36, 'ACKNOWLEDGE', () => { st.boardOpen = false; playClick(); resolvePostHole(); }, { on: true, px: 22, key: ' |Enter' });
  }

  function draw(self) {
    UI.begin(); if (large() && st.ledgerOverlayOpen) return;                         // the ledger lies over all of it then, and two pages would take the place in the column from each other
    const { stage } = self, ready = self.step >= Golf.READY && self.round;
    if (stage === 'offer') offerCard(self); else if (stage === 'card') holeCard(self);
    else if (ready) { part(0, 0, 0, 0, () => strip(self)); if (stage === 'play') { part(8, 50, 8, 74, () => weather(self)); map(self); controls(self); part(W - 8, 48, W - 8, 74, () => corner(self)); words(self); } else if (stage === 'result' && self.result) resultCard(self); }
    if (self.panel === 'firm') firm(self); if (st.boardOpen && stage === 'none') board();
  }
  return { maps, draw, face, bar, health, toPar, yards, feet, holeCard };
})();

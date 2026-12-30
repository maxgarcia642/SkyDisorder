/**
 * SkyDisorder golf — playing a hole: club, aim, the three-click meter, penalties, the rival.
 *
 * No drawing, no sound and no game state in here: it takes a hole and a few numbers, and tells what happened
 * through say(). That is why tests/golf.mjs can play thousands of holes in a few seconds.
 */
const GolfRound = (() => {
  const { CLUBS, PUTTS, LIES, hit, fullDistance } = GolfFlight, FPS = 60;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), PUTTER = CLUBS.length - 1;
  /** The meter, in shares of full power: top, where it gives up, the perfect spot; seconds are at normal speed. */
  const METER = { up: 1.28, down: 1.05, top: 1.1, late: -0.13, sweet: 0.012, good: 0.035, worst: 0.09 };
  const OVER_PAR = 4, TAP_IN = 0.5;
  /**
   * Shots with a shape. BEND: the side spin of a draw (−, it bends left) and of a fade (+, right). WINDY: what the wind does to a low, a usual and a
   * high ball, against the usual one. WAYS: what the caddy tries when something stands in the way, as [bend, loft].
   */
  const BEND = 0.6, WINDY = [0.55, 1, 1.25], WAYS = [[0, 1], [-1, 0], [1, 0], [-1, 1], [1, 1], [0, -1]];
  const called = ({ bend, loft }) => [loft > 0 ? 'HIGH' : loft < 0 ? 'LOW' : '', bend < 0 ? 'DRAW' : bend > 0 ? 'FADE' : ''].filter(Boolean).join(' ') || 'STRAIGHT';
  const struck = (e) => e.type === 'tree' || e.type === 'clang';

  // ── a shot, worked out in one go and then shown ──────────────────────────────────────────
  /** Run a shot to its end. → { path: [x, y, z, rolling, …] at 60 a second, events with a frame each, shot }.  bend: { frame, vx, vy } pushes it on the way */
  function trace(spec, bend = null) {
    const shot = hit(spec), path = [shot.x, shot.y, shot.z, 0], events = []; let n = 0, seen = 0;
    while (!shot.done) {
      shot.step(); n++;
      while (seen < shot.events.length) events.push({ ...shot.events[seen++], frame: Math.floor(n / 4) });
      if (n % 4 === 0) { path.push(shot.x, shot.y, shot.z, shot.rolling ? 1 : 0); if (bend && n / 4 === bend.frame) { shot.vx += bend.vx; shot.vy += bend.vy; } }
    }
    path.push(shot.x, shot.y, shot.z, 1); return { path, events, shot, frames: path.length / 4 - 1 };
  }
  /** Where a shot ends, as [metres along the aim, metres to the right of it]. */
  function endOf(spec) { const s = hit(spec).run(1 / 120), dx = s.x - spec.from.x, dy = s.y - spec.from.y, a = spec.aim; return [dx * Math.sin(a) + dy * Math.cos(a), dx * Math.cos(a) - dy * Math.sin(a), s]; }
  /** The same hole with the cup closed: a ball that drops in must not count as one that came up short. */
  const closed = new WeakMap(), shut = (hole) => { if (!closed.has(hole)) closed.set(hole, Object.create(hole, { pin: { value: null } })); return closed.get(hole); };
  /** The same hole with nothing standing on it: how hard to hit does not depend on what is in the way. */
  const cleared = new WeakMap(), bare = (hole) => { if (!cleared.has(hole)) cleared.set(hole, Object.create(hole, { trees: { value: [] }, treeRows: { value: null } })); return cleared.get(hole); };
  /** The power that sends this club that many metres along the aim. In still air, if no wind is given. */
  function powerFor(spec, metres, tries = 8) {
    let lo = 0.03, hi = METER.top; if (spec.hole) spec = { ...spec, hole: shut(spec.hole) }; if (endOf({ ...spec, power: hi })[0] <= metres) return hi;
    for (let i = 0; i < tries; i++) { const mid = (lo + hi) / 2; if (endOf({ ...spec, power: mid })[0] < metres) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }

  // ── thinking ahead: the caddy and the rival use the same head ────────────────────────────
  const longest = (lie) => (lie === 'tee' ? 0 : lie === 'fairway' ? 1 : lie === 'rough' ? 2 : 3);
  const onGreen = (hole, p) => { const lie = hole.surfaceAt(p.x, p.y); return lie === 'green' || (lie === 'fairway' && hole.outside(hole.green, p.x, p.y) < 2.7); };
  const reach = (hole, p, club) => fullDistance(CLUBS[club]) * (LIES[hole.surfaceAt(p.x, p.y)] || LIES.rough)(CLUBS[club]);
  /** The shortest club that still gets that far. */
  function clubFor(hole, from, metres) { const first = longest(hole.surfaceAt(from.x, from.y)); for (let c = PUTTER - 1; c >= first; c--) if (reach(hole, from, c) * 1.02 >= metres) return c; return first; }
  /** Which putter setting: the smallest with a bit to spare. */
  const rangeFor = (metres) => { const i = PUTTS.findIndex(r => r >= metres * 1.18 + 0.4); return i < 0 ? PUTTS.length - 1 : i; };

  /** A sensible target from here: the pin when it can be reached, else grass on the way. → { x, y, club, range, pin } */
  function target(hole, from) {
    const { pin } = hole, metres = Math.hypot(pin.x - from.x, pin.y - from.y);
    if (onGreen(hole, from)) return { x: pin.x, y: pin.y, club: PUTTER, range: rangeFor(metres), pin: true };
    const first = longest(hole.surfaceAt(from.x, from.y)), far = reach(hole, from, first);
    if (metres <= far * 1.03) return { x: pin.x, y: pin.y, club: clubFor(hole, from, metres), range: 2, pin: true };
    const here = hole.alongOf(from.y); let best = null;
    for (let d = far; d > 60; d -= 7) {
      const p = hole.along(here + d), away = Math.hypot(p.x - from.x, p.y - from.y); if (away > far * 1.01) continue;
      const club = clubFor(hole, from, away), land = GolfFlight.carryOf(CLUBS[club], away) / (away || 1), q = { x: from.x + (p.x - from.x) * land, y: from.y + (p.y - from.y) * land };
      let bad = 0; for (const [x, y, r] of [[p.x, p.y, 9], [q.x, q.y, 9]]) for (const [dx, dy] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) { const s = hole.surfaceAt(x + dx, y + dy); bad += s === 'water' ? 6 : s === 'ob' ? 5 : s === 'sand' ? 2 : s === 'rough' ? 0.5 : 0; }
      const worth = bad * 6 - d * 0.25; if (!best || worth < best.worth) best = { x: p.x, y: p.y, club, range: 2, pin: false, worth };
    }
    return best || { x: pin.x, y: pin.y, club: first, range: 2, pin: true };
  }

  /** Aim and power that really get there: wind, slopes and all. The rival plays this, plus its own mistakes. */
  function solve(hole, from, t, wind) {
    const club = CLUBS[t.club], metres = Math.hypot(t.x - from.x, t.y - from.y), base = Math.atan2(t.x - from.x, t.y - from.y), spec = { hole, from, club, wind, range: PUTTS[t.range], aim: base, power: 0.5 };
    if (club.putter) {
      let best = null;                                                                      // try lines and speeds; the best one drops, or stops closest
      const look = (list, speeds) => { for (const a of list) for (const k of speeds) { const s = hit({ ...spec, aim: base + a, power: clamp((metres * k + 0.25) / spec.range, 0.03, 1.1) }).run(1 / 120), miss = s.holed ? -1 + Math.abs(a) * 0.5 : Math.hypot(s.x - t.x, s.y - t.y); if (!best || miss < best.miss) best = { miss, aim: base + a, a, k, power: clamp((metres * k + 0.25) / spec.range, 0.03, 1.1) }; } };
      look([-0.16, -0.08, -0.03, 0, 0.03, 0.08, 0.16], [0.9, 1.08, 1.3]); look([-0.03, -0.015, 0.015, 0.03].map(d => d + best.a), [best.k - 0.08, best.k, best.k + 0.08]); return best;
    }
    for (let i = 0; i < 3; i++) { spec.power = powerFor(spec, metres, 7); const [, side] = endOf(spec); if (Math.abs(side) < 0.6) break; spec.aim -= Math.atan2(side, metres) * 0.9; }
    return { aim: spec.aim, power: spec.power };
  }

  /** What a swing's timing does to the ball. miss: early > 0 (hook), late < 0 (slice); wide: 1 = normal, more is more forgiving */
  function timing(club, power, miss, lie, wide = 1, hard = 1) {
    const sweet = METER.sweet * wide, off = Math.sign(miss) * Math.max(0, Math.abs(miss) - sweet) / wide, k = clamp(off / METER.worst, -1, 1), over = Math.max(0, power - 1) * 5;
    if (club.putter) return { curve: 0, push: -k * 5, word: Math.abs(miss) <= sweet ? 'perfect' : Math.abs(off) < METER.good ? 'good' : 'off' };
    const touchy = (club.wood ? 1.1 : club.up > 25 ? 0.55 : 0.85) * (lie === 'rough' ? 1.25 : lie === 'sand' ? 1.35 : 1) * (1 + over) * hard;
    return { curve: clamp(-k * touchy, -1, 1), push: clamp(-k * 1.8 * touchy, -4, 4), word: Math.abs(miss) <= sweet ? 'perfect' : Math.abs(off) < METER.good ? 'good' : miss > 0 ? 'early' : 'late' };
  }

  // ── the round ────────────────────────────────────────────────────────────────────────────
  class Round {
    /**
     * mods: { speed: meter speed (1 = normal), wide: how forgiving the timing is (1 = normal), touch: the same for putts only, far: distance (1 = normal),
     *         still: no wind, steady: two clicks instead of three, mulligans, drift: degrees and lift: share, from a minigame (first shot only) }
     * at: what keep() returned, to go on where a hole was left
     */
    constructor({ hole, seed = 1, wind = null, mods = {}, say = () => {}, at = null }) {
      Object.assign(this, { hole, say, rnd: GolfCourse.dice(seed * 48271 + hole.world * 991 + hole.number * 31), mods: { speed: 1, wide: 1, touch: 1, far: 1, still: false, steady: false, mulligans: 0, drift: 0, lift: 0, ...mods } });
      const v = hole.wind * (0.25 + 0.75 * this.rnd()), a = this.rnd() * Math.PI * 2; this.wind = wind || { x: Math.sin(a) * v, y: Math.cos(a) * v };
      if (this.mods.still) this.wind = { x: 0, y: 0 };
      this.ball = { x: 0, y: 1, lie: 'tee' }; this.strokes = 0; this.putts = 0; this.penalties = 0; this.shots = []; this.phase = 'ready'; this.over = null; this.pos = 0; this.power = 0; this.fly = null; this.wait = 0; this.time = 0;
      if (at) { this.ball = { x: at.x, y: at.y, lie: hole.surfaceAt(at.x, at.y) }; Object.assign(this, { strokes: at.strokes, putts: at.putts, penalties: at.penalties, shots: at.shots.map(s => ({ ...s })) }); }
      this.address();
    }
    /** Everything needed to go on with this hole later, as plain data. */
    keep() { const { ball, strokes, putts, penalties, shots } = this; return { x: ball.x, y: ball.y, strokes, putts, penalties, shots: shots.map(({ club, lie, total, before }) => ({ club, lie, total, before })) }; }
    get par() { return this.hole.par; }
    get club() { return CLUBS[this.clubNo]; }
    get range() { return PUTTS[this.rangeNo]; }
    get putting() { return this.club.putter; }
    /** What the called shape does to this shot. A putt has none. */
    get bend() { return this.putting ? 0 : this.shape.bend; }
    get loft() { return this.putting ? 0 : this.shape.loft; }
    get toPin() { return Math.hypot(this.hole.pin.x - this.ball.x, this.hole.pin.y - this.ball.y); }
    get most() { return this.par + OVER_PAR; }
    /** How forgiving the timing is for this shot. */
    get wide() { return this.mods.wide * (this.putting ? 1.15 * this.mods.touch : 1); }
    /** Seconds the meter needs from nothing to full power. */
    get upTime() { return METER.up / this.mods.speed; }

    /** Walk up to the ball: pick a club and a line. */
    address() {
      const t = target(this.hole, this.ball); this.goal = t; this.clubNo = t.club; this.rangeNo = t.range; this.aim = Math.atan2(t.x - this.ball.x, t.y - this.ball.y); this.phase = 'ready'; this.pos = 0; this.plan = null; this.stale = 0; this.shape = { bend: 0, loft: 0 }; this.lead = 0; this.think();
    }
    /** lead: how far beside the target a shot with a bend has to start (radians, + = right), so that it comes back to it. */
    spec(power, more) { return { hole: this.hole, from: this.ball, aim: this.bend ? this.aim + this.lead : this.aim, club: this.club, range: this.range, power, boost: this.club.putter ? 1 : this.mods.far, wind: { x: 0, y: 0 }, curve: this.bend * BEND, loft: this.loft, ...more }; }
    /** Where to start a shot with that bend and height, and how hard to hit it, to get level with the target: in still air, and as if nothing stood in the way. */
    reckon(bend, loft) {
      const { ball, goal, aim } = this, sin = Math.sin(aim), cos = Math.cos(aim), metres = Math.max(1, (goal.x - ball.x) * sin + (goal.y - ball.y) * cos) + (this.club.putter ? 0.3 : 0), hole = bare(this.hole);
      const make = (power, lead) => this.spec(power, { hole, aim: aim + lead, curve: bend * BEND, loft }); let lead = -bend * 0.07, power = powerFor(make(0.5, lead), metres * Math.cos(lead));
      for (let i = 0; bend && i < 4; i++) {
        const s = endOf(make(power, lead))[2], x = s.x - ball.x, y = s.y - ball.y, side = x * cos - y * sin; if (Math.abs(side) < 0.4) break;
        lead = clamp(lead - Math.atan2(side, Math.max(5, x * sin + y * cos)), -0.4, 0.4); power = powerFor(make(0.5, lead), metres * Math.cos(lead));
      }
      return { lead, power };
    }
    /** The mark on the meter and the dotted line: a clean hit in still air that gets level with the target. */
    think() {
      const { ball, aim } = this, { lead, power } = this.reckon(this.bend, this.loft); this.lead = lead; const spec = this.spec(power), { path, shot, events } = trace(spec), putt = this.club.putter, down = events.find(e => e.type === 'bounce' || e.type === 'splash');
      let tree = putt ? null : events.find(struck); if (tree) { const free = endOf({ ...spec, hole: bare(this.hole) })[2]; if (Math.hypot(free.x - shot.x, free.y - shot.y) < 6) tree = null; }       // brushed, but the ball gets there all the same
      this.plan = { power, short: power >= METER.top - 0.001, path, land: putt ? null : (this.bend || tree) && down ? { x: down.x, y: down.y } : { x: ball.x + Math.sin(aim) * shot.carry, y: ball.y + Math.cos(aim) * shot.carry }, end: { x: shot.x, y: shot.y }, tree: tree ? { x: tree.x, y: tree.y, z: tree.z } : null };
      this.stale = 0; this.tip = null; this.ways = tree ? WAYS.filter(([bend, loft]) => bend !== this.bend || loft !== this.loft) : null;
    }
    /** Something stands in the way: which shape gets past it, and about as far? Tried one a frame, so that nobody waits for it. The answer is in tip. */
    seek() {
      const [bend, loft] = this.ways.shift(), { ball, aim } = this, { lead, power } = this.reckon(bend, loft), spec = this.spec(power, { aim: aim + lead, curve: bend * BEND, loft }), s = hit(spec).run(1 / 120), free = endOf(this.spec(this.plan.power, { hole: bare(this.hole) }))[2];
      const want = Math.hypot(free.x - ball.x, free.y - ball.y), dx = s.x - ball.x, dy = s.y - ball.y, lie = this.hole.surfaceAt(s.x, s.y), side = Math.abs(dx * Math.cos(aim) - dy * Math.sin(aim));
      if (!s.events.some(struck) && !s.water && lie !== 'ob' && lie !== 'sand' && dx * Math.sin(aim) + dy * Math.cos(aim) > want * 0.86 && side < Math.max(8, want * 0.08)) { this.tip = { bend, loft }; this.ways = null; } else if (!this.ways.length) this.ways = null;
    }
    /** Ask the ball for a shape: bend −1 a draw, 1 a fade; loft −1 low, 1 high. It goes for this one shot. */
    form(bend, loft) {
      if (this.phase !== 'ready' || this.putting) return false; bend = clamp(Math.round(bend), -1, 1); loft = clamp(Math.round(loft), -1, 1); if (bend === this.shape.bend && loft === this.shape.loft) return false;
      this.shape = { bend, loft }; this.think(); return true;
    }
    /** Turn by so many degrees (+ = right). */
    turn(degrees) { if (this.phase !== 'ready') return; this.aim += degrees * Math.PI / 180; this.stale ||= this.time + 0.12; }
    /** Aim at a spot on the ground; it becomes the target that the mark on the meter is for. */
    aimAt(x, y) { if (this.phase !== 'ready' || Math.hypot(x - this.ball.x, y - this.ball.y) < 1) return; const { pin } = this.hole; this.goal = Math.hypot(x - pin.x, y - pin.y) < 6 ? { ...this.goal, x: pin.x, y: pin.y, pin: true } : { ...this.goal, x, y, pin: false }; this.aim = Math.atan2(this.goal.x - this.ball.x, this.goal.y - this.ball.y); this.think(); }
    /** Next longer (-1) or shorter (+1) club; on the green the next putter setting. */
    change(by) {
      if (this.phase !== 'ready') return false;
      if (this.club.putter && onGreen(this.hole, this.ball)) { const r = clamp(this.rangeNo + by, 0, PUTTS.length - 1); if (r === this.rangeNo) return false; this.rangeNo = r; }
      else { const c = clamp(this.clubNo + by, 0, PUTTER); if (c === this.clubNo) return false; this.clubNo = c; if (this.club.putter) this.rangeNo = rangeFor(this.toPin); }
      this.think(); return true;
    }
    /** How the shot plays: metres to the pin, up or down, wind along and across the aim (m/s, + = helping, + = to the right). */
    advice() {
      const { ball, hole, wind, aim } = this, blown = WINDY[this.loft + 1], rise = hole.heightAt(hole.pin.x, hole.pin.y) - hole.heightAt(ball.x, ball.y), tail = wind.x * Math.sin(aim) + wind.y * Math.cos(aim), cross = wind.x * Math.cos(aim) - wind.y * Math.sin(aim), d = this.toPin;
      return { metres: d, rise, tail, cross, wind: Math.hypot(wind.x, wind.y), plays: this.putting ? d : d + rise * 0.95 - d * tail * (tail > 0 ? 0.012 : 0.024) * blown, aside: this.putting ? 0 : d * cross * 0.0165 * blown };
    }

    /** The one button. */
    press() {
      if (this.phase === 'ready') { if (this.stale) this.think(); this.phase = 'power'; this.pos = 0; this.rising = true; this.say('start'); return true; }
      if (this.phase === 'power') {
        if (this.pos < 0.04) return false; this.power = this.pos; this.say('power', { power: this.power });
        if (this.mods.steady) { const g = (this.rnd() + this.rnd() + this.rnd() - 1.5) / 1.5; this.swing(this.power, g * 0.055); } else this.phase = 'timing';
        return true;
      }
      if (this.phase === 'timing') { this.swing(this.power, this.pos); return true; }
      if (this.phase === 'flight' && this.fly.i > 20) { this.fly.fast = true; return true; }
      return false;
    }
    /** Step back from a swing that has not reached full power yet. */
    cancel() { if (this.phase === 'power') { this.phase = 'ready'; this.pos = 0; return true; } return false; }

    /** Hit it. power: 0 … 1.1; miss: where the marker was when it was stopped, 0 = perfect. */
    swing(power, miss) {
      const { ball, mods } = this, first = this.shots.length === 0, t = timing(this.club, power, miss, ball.lie, this.wide, this.hole.touchy);
      const spec = this.spec(power * (first ? 1 + mods.lift : 1), { from: { x: ball.x, y: ball.y }, wind: this.wind, curve: clamp(this.bend * BEND + t.curve, -1, 1), push: t.push + (first ? mods.drift : 0) });
      this.strokes++; if (this.putting) this.putts++; this.phase = 'flight'; this.pos = clamp(miss, METER.late, 1);
      this.fly = { ...trace(spec), spec, i: 0, f: 0, next: 0, fast: false, from: { ...ball }, word: t.word, club: this.club, power, bend: this.bend, loft: this.loft }; this.say('swing', { word: t.word, power, club: this.club, first }); return this.fly;
    }
    /** Push the flying ball so that it comes down about that many metres away from where it would have. */
    nudge(dx, dy) {
      const f = this.fly; if (this.phase !== 'flight' || !f || f.bent) return; let land = f.i; while (land < f.frames && !f.path[land * 4 + 3] && land * 4 < f.path.length) land++;
      const left = Math.max(0.4, (land - f.i) / FPS), frame = Math.max(1, f.i); Object.assign(f, trace(f.spec, { frame, vx: dx / left, vy: dy / left }), { bent: true }); while (f.next < f.events.length && f.events[f.next].frame < f.i) f.next++;
    }
    /** The ball now: { x, y, z, rolling }. */
    where() {
      if (this.phase !== 'flight') { const { x, y } = this.ball; return { x, y, z: this.hole.heightAt(x, y), rolling: false }; }
      const { path, frames, i, f } = this.fly, a = Math.min(i, frames) * 4, b = Math.min(i + 1, frames) * 4; return { x: path[a] + (path[b] - path[a]) * f, y: path[a + 1] + (path[b + 1] - path[a + 1]) * f, z: path[a + 2] + (path[b + 2] - path[a + 2]) * f, rolling: !!path[a + 3] };
    }
    /** Share of the flight still in the air, 1 … 0; for whoever wants to interrupt it. */
    get airLeft() { const f = this.fly; if (this.phase !== 'flight' || !f) return 0; if (f.air === undefined) { let n = 0; while (n < f.frames && !f.path[n * 4 + 3]) n++; f.air = n; } return Math.max(0, (f.air - f.i) / Math.max(1, f.air)); }

    update(dt) {
      this.time += dt;
      if (this.phase === 'ready') { if (this.stale) { if (this.time > this.stale) this.think(); } else if (this.ways) this.seek(); }
      else if (this.phase === 'power') {
        this.pos += dt / this.upTime * (this.rising ? 1 : -1); if (this.pos >= METER.top) { this.pos = METER.top * 2 - this.pos; this.rising = false; }
        if (this.pos <= 0) { this.phase = 'ready'; this.pos = 0; this.say('waggle'); }                       // let it run back: nothing happened
      } else if (this.phase === 'timing') { this.pos -= dt / (METER.down / this.mods.speed); if (this.pos <= METER.late) this.swing(this.power, METER.late); }
      else if (this.phase === 'flight') {
        const f = this.fly, n = f.f + dt * FPS * (f.fast ? 5 : 1); f.i = Math.min(f.frames, f.i + Math.floor(n)); f.f = n % 1;
        while (f.next < f.events.length && f.events[f.next].frame <= f.i) { const e = f.events[f.next++]; this.say(e.type, e); }
        if (f.i >= f.frames) this.settle();
      } else if (this.phase === 'rest') { this.wait -= dt; if (this.wait <= 0) { if (this.over) this.phase = 'over'; else this.address(); } }
    }

    /** The ball has stopped: what does that cost, and where does it go on? */
    settle() {
      const { fly, hole } = this, s = fly.shot, from = fly.from, end = { x: s.x, y: s.y }, lie = s.holed ? 'cup' : s.water ? 'water' : hole.surfaceAt(s.x, s.y), before = Math.hypot(hole.pin.x - from.x, hole.pin.y - from.y);
      const shot = { from, to: end, club: fly.club.id, word: fly.word, lie, carry: s.carry, total: s.travelled, left: hole.toPin(s.x, s.y), before, bend: fly.bend, loft: fly.loft }; this.shots.push(shot); this.fly = null; this.phase = 'rest'; this.wait = 1.1;
      if (s.holed) { this.ball = { ...end, lie: 'green' }; return this.finish(); }
      if (lie === 'water' || lie === 'ob') {
        if (this.mods.mulligans > 0) { this.mods.mulligans--; this.strokes--; if (fly.club.putter) this.putts--; this.shots.pop(); this.wait = 1.6; this.say('mulligan', shot); return; }
        this.strokes++; this.penalties++; shot.penalty = true; this.wait = 1.8;
        if (lie === 'water') { const p = this.dropPoint(fly.path, from); this.ball = { ...p, lie: hole.surfaceAt(p.x, p.y) }; }                          // out of bounds: play it again from the same place
        this.say(lie, shot);
      } else {
        this.ball = { ...end, lie };
        if (lie === 'green' && shot.left <= TAP_IN && this.strokes < this.most) { this.strokes++; this.putts++; this.say('tapin', shot); return this.finish(); }      // after the last stroke allowed there is none left to tap it in with
        this.say('rest', shot);
      }
      if (this.strokes >= this.most) { this.strokes = this.most; this.finish(true); }
    }
    /** Dry land next to where the ball went into the water, on the side it came from. */
    dropPoint(path, from) {
      const { hole } = this; let i = path.length / 4 - 1; while (i > 0 && hole.gapAt(path[i * 4], path[i * 4 + 1]) < 0.5) i--;
      const x = path[i * 4], y = path[i * 4 + 1], d = Math.hypot(from.x - x, from.y - y) || 1, ok = (px, py) => { const s = hole.surfaceAt(px, py); return (s === 'fairway' || s === 'rough') && hole.gapAt(px, py) > 1.6 && hole.trees.every(t => Math.hypot(t.x - px, t.y - py) > t.r + 1); };
      for (let back = 2; back < d; back += 2) for (const side of [0, 4, -4, 9, -9]) { const px = x + ((from.x - x) * back - (from.y - y) * side) / d, py = y + ((from.y - y) * back + (from.x - x) * side) / d; if (ok(px, py)) return { x: px, y: py }; }
      return { x: from.x, y: from.y };
    }
    finish(pickedUp = false) {
      const { strokes, par, putts, penalties, shots } = this, drive = shots.find(s => s.club === 'driver'); this.phase = 'rest'; this.wait = pickedUp ? 1.6 : 1.2;
      const on = shots.findIndex(s => s.lie === 'green' || s.lie === 'cup'); this.over = { strokes, par, putts, penalties, pickedUp, ace: strokes === 1, overPar: strokes - par, green: on >= 0 && on + 1 <= par - 2, drive: drive ? drive.total : 0, longPutt: shots.length && shots[shots.length - 1].club === 'putter' && shots[shots.length - 1].lie === 'cup' ? shots[shots.length - 1].before : 0 };
      this.say(pickedUp ? 'pickup' : 'holed!', this.over);
    }
  }

  // ── somebody else plays ──────────────────────────────────────────────────────────────────
  /** skill: 0 = everything goes astray … 1 = a machine. Plays the round's current shot. */
  function botShot(round, skill) {
    const { hole, ball, rnd } = round, g = () => (rnd() + rnd() + rnd() + rnd() - 2) * 0.87, loose = 1 - skill;                                   // roughly a bell curve, sigma 0.5
    const t = target(hole, ball), best = solve(hole, ball, t, round.wind); round.clubNo = t.club; round.rangeNo = t.range; round.aim = best.aim;
    const putt = round.putting; round.swing(clamp(best.power * (1 + g() * (putt ? 0.3 : 0.17) * loose), 0.03, METER.top), g() * (putt ? 0.13 : 0.16) * loose);
  }
  /** A whole hole at once. → { strokes, over, spots: where the ball lay after each shot } */
  function playOut({ hole, seed, wind, skill, mods }) {
    const r = new Round({ hole, seed, wind, mods }), spots = [];
    r.think = () => {};                                                                                                                             // it needs no line on the ground
    for (let i = 0; i < 40 && !r.over; i++) { r.phase = 'ready'; const n = r.strokes; botShot(r, skill); r.fly.i = r.fly.frames; r.settle(); spots.push({ ...r.shots[r.shots.length - 1], strokes: r.strokes, paid: r.strokes - n }); if (!r.over) { r.goal = target(hole, r.ball); } }
    return { strokes: r.strokes, over: r.over, spots };
  }

  return { METER, BEND, called, Round, playOut, botShot, target, solve, powerFor, trace, timing, onGreen, FPS };
})();

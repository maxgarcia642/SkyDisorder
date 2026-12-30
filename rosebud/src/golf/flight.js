/**
 * SkyDisorder golf — the ball: flight, bounce, roll, trees and the cup.
 *
 * Metres and seconds. x: right, y: down the hole, z: up. No drawing and no game state in here, and nothing random:
 * the same shot on the same hole always ends in the same place.
 *
 * The air and the ground follow two MIT projects (see THIRD_PARTY_NOTICES.md): Open-Birdie (lift and drag, bounce,
 * spin-back, rolling on slopes, the cup) and golf-ball-flight-sim (launch speed, angle and spin of each club).
 */
const GolfFlight = (() => {
  const MPH = 0.44704, YD = 0.9144, RPM = Math.PI / 30, G = 9.81;
  const MASS = 0.04593, RADIUS = 0.02135, KQ = 0.5 * 1.225 * Math.PI * RADIUS * RADIUS;      // air density × ball area / 2
  const CD = [0.1304, 0.9287, -0.8259], CL = [0.0504, 1.2031, -1.1490];                      // drag and lift against spin
  const SPIN_DECAY = 0.04, ROLL_INERTIA = 5 / 7, STOPPED = 0.05, STEP = 1 / 240;
  const CUP_RADIUS = 0.11, CUP_SPEED = 2.1, GREEN_MAX_SLOPE = 0.05;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  /** e: bounce, keep: speed kept along the ground, roll: slowing down (m/s²), bite: how much backspin grabs. */
  const SURFACES = {
    green:   { e: 0.30, keep: 0.35, roll: 0.523, bite: 1.0 },
    tee:     { e: 0.40, keep: 0.55, roll: 2.0,   bite: 0.5 },
    fairway: { e: 0.40, keep: 0.55, roll: 2.0,   bite: 0.6 },
    rough:   { e: 0.28, keep: 0.30, roll: 4.5,   bite: 0.2 },
    sand:    { e: 0.10, keep: 0.12, roll: 9.0,   bite: 0 },
    ob:      { e: 0.28, keep: 0.30, roll: 4.5,   bite: 0.2 },
  };
  /** How much of a full shot is left from each lie. Woods suffer most; the sand wedge is made for sand. */
  const LIES = {
    tee: () => 1, fairway: () => 1, green: () => 1,
    rough: (club) => (club.wood ? 0.72 : club.up > 20 ? 0.9 : 0.82),
    sand: (club) => (club.id === 'sw' ? 0.8 : club.wood ? 0.35 : 0.55),
    ob: () => 0.7,
  };

  // Tour launch numbers, slowed down to a good club player.
  const CLUBS = [
    { id: 'driver', name: 'DRIVER',     mph: 158, up: 11.5, rpm: 2545, wood: true },
    { id: 'wood3',  name: '3 WOOD',     mph: 148, up: 11,   rpm: 3400, wood: true },
    { id: 'iron5',  name: '5 IRON',     mph: 126, up: 13.5, rpm: 5000 },
    { id: 'iron7',  name: '7 IRON',     mph: 113, up: 17.5, rpm: 6600 },
    { id: 'iron9',  name: '9 IRON',     mph: 101, up: 22,   rpm: 8000 },
    { id: 'pw',     name: 'WEDGE',      mph: 89,  up: 27,   rpm: 8800 },
    { id: 'sw',     name: 'SAND WEDGE', mph: 72,  up: 34,   rpm: 9200 },
    { id: 'putter', name: 'PUTTER',     putter: true, up: 0, rpm: 0 },
  ];
  /** A ball that is asked to stay low, to fly as always, or to go high: times the club's launch angle, spin and speed. */
  const HEIGHTS = [{ up: 0.62, spin: 0.75, speed: 1 }, { up: 1, spin: 1, speed: 1 }, { up: 1.35, spin: 1.2, speed: 0.95 }];
  /** Full-power distances the putter can be set to, in metres. */
  const PUTTS = [3, 6, 12, 24, 40];

  const FLAT = { heightAt: () => 0, slopeAt: (x, y, out) => { out.x = out.y = 0; return out; }, surfaceAt: () => 'fairway', trees: [], pin: null, stimp: 1, top: 0.1, treeTop: 0 };

  /** Drag, lift and gravity for a ball moving at v through wind w, spinning around axis (a unit vector). */
  function pull(vx, vy, vz, wx, wy, omega, axis, out) {
    const rx = vx - wx, ry = vy - wy, v = Math.sqrt(rx * rx + ry * ry + vz * vz) || 1e-6, q = KQ * v * v / MASS;                       // (Math.hypot is many times slower)
    const sp = Math.min(0.75, omega * RADIUS / v), cd = CD[0] + (CD[1] + CD[2] * sp) * sp, cl = Math.max(0, CL[0] + (CL[1] + CL[2] * sp) * sp);
    const mx = axis.y * vz - axis.z * ry, my = axis.z * rx - axis.x * vz, mz = axis.x * ry - axis.y * rx, m = Math.sqrt(mx * mx + my * my + mz * mz) || 1;
    out.x = q * (-cd * rx / v + cl * mx / m); out.y = q * (-cd * ry / v + cl * my / m); out.z = q * (-cd * vz / v + cl * mz / m) - G;
    return out;
  }

  /** One shot in progress. step() moves it by 1/240 s; events collects what the game shows and plays. */
  class Shot {
    /**
     * hole: { heightAt, slopeAt, surfaceAt, trees, pin }   from: { x, y }   aim: radians, 0 = straight up the hole, + = right
     * speed (m/s), up (degrees), spin (rad/s), curve: -1 … 1, hook to slice   wind: { x, y } in m/s
     */
    constructor({ hole = FLAT, from, aim, speed, up = 0, spin = 0, curve = 0, wind = { x: 0, y: 0 } }) {
      const rise = up * Math.PI / 180, dx = Math.sin(aim), dy = Math.cos(aim), tilt = curve * 24 * Math.PI / 180;
      Object.assign(this, { hole, wind, spin, from: { x: from.x, y: from.y }, x: from.x, y: from.y, z: hole.heightAt(from.x, from.y), t: 0, bounces: 0, done: false, holed: false, water: false, carry: null, events: [], hit: new Set(), slowFor: 0 });
      this.vx = dx * Math.cos(rise) * speed; this.vy = dy * Math.cos(rise) * speed; this.vz = Math.sin(rise) * speed;
      this.axis = { x: dy * Math.cos(tilt), y: -dx * Math.cos(tilt), z: -Math.sin(tilt) };           // leaning right (slice) for curve > 0
      this.rolling = up <= 0; this.apex = this.ground = this.z; this.a = {}; this.b = {}; this.g = { x: 0, y: 0 };
      if (!this.rolling) this.z += 0.02;
    }
    get speed() { return Math.hypot(this.vx, this.vy, this.vz); }
    /** Horizontal distance from where it was hit. */
    get travelled() { return Math.hypot(this.x - this.from.x, this.y - this.from.y); }
    say(type, more) { this.events.push({ type, x: this.x, y: this.y, z: this.z, v: this.speed, ...more }); }
    finish() { this.done = true; this.vx = this.vy = this.vz = 0; if (!this.carry) this.carry = this.travelled; }

    step(dt = STEP) {
      if (this.done) return;
      this.t += dt;
      if (this.rolling) this._roll(dt); else this._fly(dt);
      if (this.t > 40 && !this.done) this.finish();
    }
    /** Play it to the end. → this */
    run(dt = STEP) { while (!this.done) this.step(dt); return this; }

    _fly(dt) {
      const { a, b, wind, axis } = this, h = dt / 2, low = clamp(0.45 + (this.z - this.ground) / 25, 0.45, 1);   // less wind near the ground
      pull(this.vx, this.vy, this.vz, wind.x * low, wind.y * low, this.spin, axis, a);
      pull(this.vx + a.x * h, this.vy + a.y * h, this.vz + a.z * h, wind.x * low, wind.y * low, this.spin, axis, b);
      const px = this.x, py = this.y, pz = this.z;
      this.x += (this.vx + a.x * h) * dt; this.y += (this.vy + a.y * h) * dt; this.z += (this.vz + a.z * h) * dt;
      this.vx += b.x * dt; this.vy += b.y * dt; this.vz += b.z * dt;
      this.spin *= Math.exp(-SPIN_DECAY * dt);
      if (this.z > this.apex) this.apex = this.z;
      this._branches(px, py, pz);
      if (this.z > this.hole.top) { this.ground = 0; return; }                 // above every hill
      this.ground = this.hole.heightAt(this.x, this.y);
      if (this.z <= this.ground) { this.z = this.ground; this._land(); }
    }
    /** Leaves take most of the speed, once per tree. */
    _branches() {
      const { trees, treeRows } = this.hole, near = treeRows ? treeRows[Math.floor(this.y / 8) + 8] : trees; if (!near || this.z > this.hole.treeTop) return;      // only the ones in this strip of ground
      for (const t of near) {
        const dx = this.x - t.x, dy = this.y - t.y;
        if (dx > t.r || dx < -t.r || dy > t.r || dy < -t.r || this.hit.has(t)) continue;
        const up = (this.z - t.z) / t.h, d = Math.sqrt(dx * dx + dy * dy), wide = up < 0 || up > 1 ? 0 : t.solid ? t.r : up < 0.22 ? 0.3 : t.r * Math.sin(Math.PI * clamp((up - 0.22) / 0.78 * 0.85 + 0.15, 0, 1));
        if (d > wide) continue;
        this.hit.add(t);
        if (t.solid && this.t < 0.01 && this.vx * dx + this.vy * dy >= 0) continue;                    // a ball that lay against a rock is hit away from it
        const side = Math.sign(this.vx * dy - this.vy * dx) || 1, turn = side * 0.5 * (d / (t.r || 1)), slow = t.solid ? -0.3 : 0.3, c = Math.cos(turn), s = Math.sin(turn);
        [this.vx, this.vy] = [(this.vx * c - this.vy * s) * slow, (this.vx * s + this.vy * c) * slow]; this.vz *= 0.3; this.spin *= 0.2;
        this.say(t.solid ? 'clang' : 'tree', { tree: t });
      }
    }
    /** A rolling ball does not go through a rock either. What went straight at it comes back with a third of that speed; what was going past it goes on past it. Once a rock. */
    _rocks() {
      const { trees, treeRows } = this.hole, near = treeRows ? treeRows[Math.floor(this.y / 8) + 8] : trees; if (!near) return;
      for (const t of near) {
        if (!t.solid || this.hit.has(t)) continue;
        const dx = this.x - t.x, dy = this.y - t.y, d = Math.sqrt(dx * dx + dy * dy), into = d ? (this.vx * dx + this.vy * dy) / d : 0;
        if (d > t.r || into >= 0) continue;                                  // not there, or on its way out already
        this.hit.add(t); this.vx -= 1.3 * into * dx / d; this.vy -= 1.3 * into * dy / d; this.say('clang', { tree: t });
      }
    }
    _land() {
      const surface = this.hole.surfaceAt(this.x, this.y), g = this.hole.slopeAt(this.x, this.y, this.g), len = Math.hypot(g.x, g.y, 1), nx = -g.x / len, ny = -g.y / len, nz = 1 / len;
      const into = this.vx * nx + this.vy * ny + this.vz * nz;
      if (into >= 0) { this.z += 0.001; return; }                          // skimming away from a slope
      if (this.carry === null) this.carry = this.travelled;
      if (surface === 'water') { this.water = true; this.say('splash'); return this.finish(); }
      if (this._nearCup() < CUP_RADIUS * 0.8) return this._drop('dunk');
      const s = SURFACES[surface] || SURFACES.rough, bite = s.bite * Math.min(1, this.spin / 900);
      this.say('bounce', { surface, hard: -into }); this.bounces++;
      const tx = this.vx - nx * into, ty = this.vy - ny * into, tz = this.vz - nz * into;
      let keep = s.keep * (1 - 0.8 * bite), e = s.e, back = false;
      if (surface === 'green') {
        e *= Math.min(1, (into <= -20 ? 0.12 : 0.510 + 0.0375 * into + 0.000903 * into * into) / 0.30);      // a hard landing digs in
        if (!this.zipped && bite > 0.55 && -into > 9) {                                                      // a full wedge comes back a little
          const k = clamp((-into - 9) / 5, 0, 1), along = Math.hypot(tx, ty, tz);
          this.zipped = true; keep += (-0.08 - keep) * k * k * (3 - 2 * k); if (keep < 0 && -keep * along > 1.7) keep = -1.7 / along; back = keep < 0;
        }
      }
      const jump = -into * e; this.spin *= 0.55;
      if (jump < 0.7 || this.bounces >= 6 || back) { this.vx = tx * keep; this.vy = ty * keep; this.vz = 0; this.rolling = true; }
      else { this.vx = tx * keep + nx * jump; this.vy = ty * keep + ny * jump; this.vz = tz * keep + nz * jump; }
    }
    _nearCup() { const p = this.hole.pin; if (!p) return Infinity; const dx = p.x - this.x, dy = p.y - this.y; return Math.sqrt(dx * dx + dy * dy); }
    _drop(how) { this.x = this.hole.pin.x; this.y = this.hole.pin.y; this.holed = true; this.say('holed', { how }); this.finish(); }

    _roll(dt) {
      if (!this.on || Math.abs(this.x - this.ox) + Math.abs(this.y - this.oy) > 0.1) { this.on = this.hole.surfaceAt(this.x, this.y); this.ox = this.x; this.oy = this.y; }      // the ground changes every few centimetres at most
      const surface = this.on;
      if (surface === 'water') { this.water = true; this.say('splash'); return this.finish(); }
      const s = SURFACES[surface] || SURFACES.rough, slow = surface === 'green' ? s.roll / (this.hole.stimp || 1) : s.roll, g = this.hole.slopeAt(this.x, this.y, this.g);
      let gx = g.x, gy = g.y; const steep = Math.sqrt(gx * gx + gy * gy), most = surface === 'green' ? GREEN_MAX_SLOPE : 0.6;
      if (steep > most) { gx *= most / steep; gy *= most / steep; }
      const v = Math.sqrt(this.vx * this.vx + this.vy * this.vy), tilt = ROLL_INERTIA * G * Math.min(steep, most);
      if (v < STOPPED) { this.slowFor += dt; if (tilt <= slow || this.slowFor > 0.5) return this.finish(); } else this.slowFor = 0;
      const ax = -ROLL_INERTIA * G * gx - (v > 1e-6 ? slow * this.vx / v : 0), ay = -ROLL_INERTIA * G * gy - (v > 1e-6 ? slow * this.vy / v : 0);
      const nvx = this.vx + ax * dt, nvy = this.vy + ay * dt;
      if (nvx * this.vx + nvy * this.vy < 0 && tilt <= slow) return this.finish();                          // friction stops a ball, it never turns it round
      this.vx = nvx; this.vy = nvy; this.x += this.vx * dt; this.y += this.vy * dt; this.z = this.hole.heightAt(this.x, this.y); this._rocks();
      const cup = this._nearCup();
      if (cup < CUP_RADIUS) {
        if (v < CUP_SPEED) return this._drop('roll');
        if (!this.lipped) {                                                                                   // too fast: round the rim and out
          this.lipped = true; const p = this.hole.pin, side = Math.sign(this.vx * (p.y - this.y) - this.vy * (p.x - this.x)) || 1, c = Math.cos(0.6 * side), k = Math.sin(0.6 * side);
          [this.vx, this.vy] = [(this.vx * c - this.vy * k) * 0.72, (this.vx * k + this.vy * c) * 0.72]; this.say('lip');
        }
      }
    }
  }

  // ── from "how far" to "how hard" ────────────────────────────────────────────────────────
  const reach = new Map();
  /** Distances on flat fairway for speeds of 30 … 100%: [[fraction of full speed, metres], …] */
  function table(club) {
    if (!reach.has(club.id)) {
      const rows = [[0, 0]];
      for (let f = 0.3; f <= 1.0501; f += 0.05) { const s = new Shot({ from: { x: 0, y: 0 }, aim: 0, speed: club.mph * MPH * f, up: club.up, spin: club.rpm * RPM * f }).run(1 / 120); rows.push([f, s.travelled, s.carry]); }
      reach.set(club.id, rows);
    }
    return reach.get(club.id);
  }
  /** A ball on its way: the speed that sends a straight one this many metres over flat fairway, and then the height that was asked for. rest: what else a Shot needs. */
  function launch(club, metres, loft, rest) { const f = Math.max(0.12, speedShare(club, metres)), h = HEIGHTS[loft + 1]; return new Shot({ ...rest, speed: club.mph * MPH * f * h.speed, up: club.up * h.up, spin: club.rpm * RPM * f * h.spin }); }
  /** Metres a full shot goes on flat fairway, roll included. loft: −1 low, 0 as always, 1 high; curve: −1 … 1, how much it bends; share: what the lie and a boost make of the club's full distance. */
  function fullDistance(club, range = 12, loft = 0, curve = 0, share = 1) {
    if (club.putter) return range; const full = table(club).find(r => Math.abs(r[0] - 1) < 0.001)[1]; if (!loft && !curve && share === 1) return full;
    const key = [club.id, loft, curve, share.toFixed(4)].join(); if (!reach.has(key)) reach.set(key, launch(club, full * share, loft, { from: { x: 0, y: 0 }, aim: 0, curve }).run(1 / 120).travelled); return reach.get(key);
  }
  function carryOf(club, metres) { const rows = table(club); for (let i = 2; i < rows.length; i++) if (rows[i][1] >= metres) { const a = rows[i - 1], b = rows[i], k = (metres - a[1]) / (b[1] - a[1] || 1); return (a[2] || 0) + ((b[2] || 0) - (a[2] || 0)) * k; } return rows[rows.length - 1][2]; }
  /** The share of full speed that sends the ball this far, so that half the meter is half the distance. */
  function speedShare(club, metres) {
    const rows = table(club);
    for (let i = 1; i < rows.length; i++) if (rows[i][1] >= metres) { const a = rows[i - 1], b = rows[i]; return a[0] + (b[0] - a[0]) * (metres - a[1]) / (b[1] - a[1] || 1); }
    return rows[rows.length - 1][0];
  }
  /**
   * Hit it. power: 0 … 1.1 of the club's full distance; curve: -1 … 1; push: degrees off the aim;
   * range: the putter's setting in metres; boost: 1 = no help; loft: −1 low, 0 as always, 1 high.
   */
  function hit({ hole, from, aim, club, power, curve = 0, push = 0, wind, range = 12, boost = 1, loft = 0 }) {
    const lie = hole.surfaceAt(from.x, from.y), dir = aim + push * Math.PI / 180;
    if (club.putter) {
      const slow = (lie === 'green' ? SURFACES.green.roll / (hole.stimp || 1) : SURFACES.fairway.roll), metres = Math.max(0.05, power * range * boost);
      return new Shot({ hole, from, aim: dir, speed: Math.sqrt(2 * slow * metres), wind });
    }
    return launch(club, fullDistance(club) * clamp(power, 0.02, 1.12) * boost * (LIES[lie] || LIES.rough)(club), loft, { hole, from, aim: dir, curve, wind });
  }

  return { CLUBS, PUTTS, SURFACES, LIES, YD, STEP, CUP_RADIUS, Shot, hit, fullDistance, carryOf, speedShare, FLAT };
})();

/**
 * SkyDisorder golf — a hole on the screen: making it, the cameras, the golfer, the ball, and what a press does.
 *
 * round.js knows the rules, view.js draws the ground. This file shows what the round says and hands the presses on;
 * hud.js draws the numbers on top, finish.js turns a finished hole into money and standing.
 * Golf.tee() is the one way in: it starts the current hole, or goes on with it where it was left.
 */
const Golf = (() => {
  const { METER } = GolfRound, READY = 4, MPH = 2.23694;
  const smooth = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const self = {
    stage: 'none',                      // none, card (the hole's card), play, result, offer (this world is done)
    step: 0,                            // counts to READY while a hole is being made
    share: 0,                           // how much of that is done, 0 … 1
    view: null, hole: null, round: null, rival: null, plan: null, maps: null, result: null,
    toast: null, word: null, panel: '', look: null, clock: 0, since: 9, touch: !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches),
    /** True while nobody should be talking: the player is lining up, in the middle of a swing, or reads a card. */
    get quiet() { if (self.held) return true; if (self.stage === 'card' || self.stage === 'offer') return false; const phase = self.round && self.round.phase; return self.stage !== 'play' || (phase !== 'flight' && phase !== 'rest'); },
    /** Everything stands still behind an open panel. The board is called while the last putt is still being cheered: it waits for the result card to be put away. */
    get held() { return !!self.panel || st.ledgerOverlayOpen || (st.boardOpen && self.stage === 'none'); },
  };
  let seed = 0, drawn = false, stamp = 0, ahead = 0, fade = 0, shake = 0, heading = 0, eye = null, grab = null, turning = 0, turned = 0, rockets = 0, rocketAt = 0, rocketGap = 0.35, sparks = 26, holding = '';      // holding: with HOLD TO SWING, the key or finger that keeps the swing going
  const keys = { left: false, right: false }, bits = [], P = {}, Q = {};

  // ── in and out ───────────────────────────────────────────────────────────────────────────
  /** Why the run is over, or ''. */
  self.whyOver = () => {
    if (st.strikes >= st.maxStrikes) return `${st.maxStrikes} strikes. The Committee has withdrawn thy tee time.`;
    if (st.money <= 0) return 'The treasury is empty. The clubs turned out to be leased.';
    if (st.runway <= 0) return 'The runway has ended. It was on every slide.';
    if (st.equity <= 0) return 'Others now own all of it. Thou art free to go.';
    return '';
  };
  const freshHole = (world, number) => ({ world, number, day: 1 + Math.floor(Math.random() * 9), seed: 1 + Math.floor(Math.random() * 999999), keep: null, counted: 0, lift: 0, drift: 0, warm: false, review: false, still: false, sharp: false });

  self.tee = () => {
    st.screen = 'playing'; st.boardOpen = false; self.panel = ''; self.result = null; grab = null; turning = 0; holding = ''; keys.left = keys.right = false;
    const world = getWorld(), cleared = (st.worldProgress[world.id] || 0) >= world.holes; if (cleared && world.id === WORLDS.length) { goPublic(); return; }
    const why = self.whyOver(); if (why) { endRun(why); return; } let g = st.golf;
    if (g && (g.world !== world.id || g.number !== st.holeInWorld)) g = st.golf = null;
    if (!g && cleared) { self.stage = 'offer'; self.toast = self.word = null; updateFunding(); offerHelp(); return; }
    if (!g) g = st.golf = freshHole(world.id, st.holeInWorld);
    if (!g.keep) { g.still ||= consumeOwnedPowerup('umbrella'); g.sharp ||= consumeOwnedPowerup('accuracy'); }
    const { hole, round } = self;
    if (self.step >= READY && hole && round && seed === g.seed && hole.world === g.world && hole.number === g.number) {       // it is on the screen already
      if (!round.strokes && round.phase === 'ready') startRound(); else Object.assign(round.mods, swingMods(), { lift: round.mods.lift, drift: round.mods.drift });
      if (self.stage === 'none' || self.stage === 'offer') self.stage = 'play';
      return;
    }
    seed = g.seed; self.stage = 'card'; self.step = self.share = 0; work = []; drawn = false; self.round = self.rival = self.toast = self.word = self.look = null; bits.length = 0;
    self.plan = GolfCourse.plan(g.world, g.number, getHolePar());
  };
  /** Another hole in a world that is finished: for whoever still needs the money. */
  self.bonusHole = () => { st.golf = freshHole(st.currentWorld, st.holeInWorld); self.tee(); };
  /** Forget what is on the screen; the next tee() makes it anew. */
  self.leave = () => { self.stage = 'none'; self.step = 0; self.round = self.hole = null; };

  /** What the company brings to the swing, as GolfRound wants it. */
  function swingMods() {
    const g = st.golf, feud = computeCrisisDebuff(), on = (id) => st.equipment.some(e => e.id === id && e.equipped), has = (id) => st.powerups.some(p => p.id === id && p.owned);
    const id = st.roster[0], who = ARCHETYPE_STATS[id], team = st.teamStats[id], pace = 150 - (on('gloves') ? 28 : 0) - (id === 'fast_food_fiona' ? 12 : 0) + feud.meterSpeedPenalty;
    const form = (who ? 0.9 + clamp((who.base - 60) / 100, 0, 0.3) : 0.9) * (team && team.stamina < 25 ? 0.85 : 1);              // better people have a wider sweet spot, tired ones a narrower one
    return {
      speed: clamp((0.92 + (getWorld().difficulty - 1) * 0.24) * pace / 150, 0.7, 1.75), wide: form * (g.sharp ? 1.45 : 1) * (1 - Math.min(0.35, feud.anglePenalty / 70)), touch: on('putter') ? 1.35 : 1,
      far: (on('driver') ? 1.06 : 1) * (1 - (1 - feud.powerMultiplier) * 0.35), still: g.still, steady: !!(st.settings.steady || st.settings.hold), hold: !!st.settings.hold, mulligans: has('mulligan') ? 1 : 0, lift: g.lift, drift: g.drift,
    };
  }
  function startRound() {
    const g = st.golf; self.round = new GolfRound.Round({ hole: self.hole, seed: g.seed, mods: swingMods(), say: tell, at: g.keep }); self.since = 9; eye = null; heading = self.round.aim;
    if (!Number.isFinite(g.counted)) g.counted = self.round.strokes;              // a hole out of a save that kept no count yet
    countStrokes();
  }
  /**
   * The run's count of strokes keeps step with the round's. A swing that a mulligan took back, or one that was in the air
   * when the game was closed and is played again after loading, is counted once that way and not twice.
   */
  function countStrokes() { const g = st.golf, r = self.round; if (!g || !r) return; st.totalStrokes += r.strokes - g.counted; g.counted = r.strokes; }
  /** What the view still has to do for the next hole. Everything that may take a moment gets a frame of its own. */
  let work = [];
  function make() {
    if (!work.length) { self.share += 0.09; self.step++; prepare(); return; }
    try { if (work[0]() !== false) { work.shift(); self.share += 0.09; } } catch (err) { console.warn('[golf]', err.message); work = []; self.view = GolfFlat.create({ small: true }); self.view.show(self.hole); }
  }
  function makeView() {
    if (self.view && !self.view.lost) return; const small = (navigator.deviceMemory || 8) <= 3;
    self.view = GolfView.create({ load: loadSprite, small }) || GolfFlat.create({ small }); self.view.scale = self.scale || clamp(C.width / W, 1, 1.6);
  }
  /** The driver needs a moment for the 3D view: let it begin while the menu is being read. */
  self.warm = () => { try { makeView(); } catch (err) { console.warn('[golf]', err.message); self.view = null; } };
  function prepare() {
    const g = st.golf;
    if (self.step === 1) { self.hole = GolfCourse.build(g.world, g.number, getHolePar(), g.day); self.hole.skyColors = getWorld().sky; }
    else if (self.step === 2) {
      makeView(); work = self.view.pieces(self.hole);
    } else if (self.step === 3) self.maps = GolfHud.maps(self.hole);
    else if (self.step === 4) {
      startRound(); const r = RIVALS[g.world] || RIVALS[1]; self.rival = { ...r, ...GolfRound.playOut({ hole: self.hole, seed: g.seed, skill: r.skill }) };
      if (g.keep) { self.stage = 'play'; toTheBall(true); } else if (st.settings.calm) toTheBall(true); else self.look = { t: 0, life: 5.5 };
      fade = 1;
    }
  }
  /** From the card to the first shot. */
  self.go = () => { if (self.stage !== 'card' || self.step < READY) return; self.stage = 'play'; self.look = null; playClick(); toTheBall(); };
  /** From the result to whatever comes next. */
  self.next = () => {
    const done = self.result; if (self.stage !== 'result' || !done) return; self.stage = 'none'; self.result = null; playClick();
    if (done.after) done.after(); else if (!st.boardOpen) resolvePostHole();
  };

  // ── what the round says ──────────────────────────────────────────────────────────────────
  const say = (text, sub = '', color = COL.white, life = 1.7) => { self.toast = { text, sub, color, life, t: 0 }; };
  /** Words about a shot go first: what is written in the landscape waits until they are gone. */
  const wordsUp = () => self.toast || self.word || self.verdict;
  const feet = (m) => `${Math.max(1, Math.round(m / 0.3048))} FT`, yards = (m) => `${Math.round(m / GolfFlight.YD)} YD`;
  const LIE_NAMES = { fairway: 'FAIRWAY', rough: 'ROUGH', green: 'ON THE GREEN', tee: 'TEE' };
  const play = GolfSound.play;
  function tell(type, d) {
    const { hole, round } = self, style = hole.style; countStrokes();
    switch (type) {
      case 'start': play('tick', { rate: 0.8 }); break;
      case 'power': play('tick', { rate: 1.2 }); break;
      case 'swing': {
        const { club, power, word } = d, b = round.fly.from, loud = 0.45 + 0.55 * Math.min(1, power); self.since = 0; heading = round.aim;
        play(club.putter ? 'putt' : b.lie === 'sand' ? 'sand' : club.wood ? 'drive' : power < 0.5 ? 'chip' : 'iron', { volume: club.putter ? 0.4 + power * 0.6 : loud });
        if (!club.putter) { spray(b.lie === 'sand' ? style.bunker[0] : b.lie === 'tee' ? '#ffffff' : style.rough[0], b.x, b.y, b.lie === 'sand' ? 26 : 10, 3 + power * 3); if (club.wood && power > 0.8) shake = 5; }
        self.verdict = { word, putt: !!club.putter, t: 0, life: 1.6 }; if (word === 'perfect') play('sweet', { delay: 0.05 });
        if (!club.putter && Math.random() < 0.3) sayLine(getBottomHudLine(), COL.gold);
        break;
      }
      case 'bounce': play(d.surface === 'sand' ? 'sand' : 'thud', { volume: clamp(d.hard / 14, 0.12, 0.8) }); if (d.hard > 3) spray(d.surface === 'sand' ? style.bunker[0] : style[d.surface === 'green' ? 'green' : d.surface === 'fairway' ? 'fairway' : 'rough'][0], d.x, d.y, d.surface === 'sand' ? 16 : 7, Math.min(4, d.hard * 0.3)); break;
      case 'tree': play('leaves'); spray(GolfArt.TOPS[d.tree.art] || '#7ac36a', d.x, d.y, 16, 3, d.z); break;
      case 'clang': play('clang'); shake = 4; spray('#fff2a8', d.x, d.y, 10, 5, d.z); break;
      case 'splash': play('splash'); spray(style.pool[0], d.x, d.y, 30, 6.5, d.z, true); break;
      case 'lip': play('lip'); say('LIPPED OUT', 'Too fast for the cup', COL.ora); break;
      case 'holed': play('cup'); break;
      case 'tapin': play('cup', { volume: 0.7, delay: 0.25 }); break;
      case 'water': st.waterHits = (st.waterHits || 0) + 1; play('groan', { delay: 0.35 }); say(`IN THE ${style.water}`, '+1 stroke. Drop beside it', COL.cyan, 2.2); missed('water'); break;
      case 'ob': play('groan', { delay: 0.2 }); say('OUT OF BOUNDS', '+1 stroke. Same spot again', COL.red, 2.2); missed('ob'); break;
      case 'mulligan': consumeOwnedPowerup('mulligan'); play('sweet'); say('MULLIGAN MEMO', 'That swing never happened', COL.gold, 2.2); break;
      case 'rest': {
        const putt = d.club === 'putter', left = d.left, green = d.lie === 'green'; if (d.lie === 'sand') { st.sandHits = (st.sandHits || 0) + 1; missed('sand'); }
        const { bend, loft } = d, meant = !putt && (bend || loft) && (green || d.lie === 'fairway'), close = green && !putt && left < 1.6, mighty = d.club === 'driver' && d.lie === 'fairway' && d.total > GolfFlight.fullDistance(GolfFlight.CLUBS[0]);
        const name = close ? 'NEXT TO THE FLAG' : meant ? `${bend ? 'A ' : ''}${GolfRound.called(d)}, AS CALLED` : mighty ? 'A MIGHTY DRIVE' : d.lie === 'sand' ? style.sand : LIE_NAMES[d.lie] || 'ROUGH', color = close || meant || mighty ? COL.gold : d.lie === 'fairway' || green ? COL.grn : d.lie === 'sand' ? COL.ora : COL.yel;
        if (meant && Math.random() < 0.35) sayLine(pickRandom(SHAPED_LINES), COL.gold); if (putt) say(`${feet(left)} LEFT`, '', COL.white, 1.2); else say(name, `${yards(d.total)}   ${green ? feet(left) + ' to the hole' : yards(left) + ' to go'}`, color);
        if (green && !putt && left < 3) play('claps', { volume: 0.5 }); break;
      }
      case 'holed!': finale(d); break;
      case 'pickup': play('groan'); self.word = { text: 'PICKED UP', sub: `${d.strokes} strokes is enough`, color: COL.red, t: 0 }; break;
    }
  }
  /** What the ball going astray does to the company's name. */
  function missed(kind) {
    if (kind === 'water') { adjustStanding('Forgeharvest', -3); adjustStanding('NativeHollows', -1); } else if (kind === 'sand') adjustStanding('FarmableFractions', 2);
    if (Math.random() < 0.6) sayLine(pickRandom(MISS_STINGERS), COL.ora);
  }
  const NAMES = { '-3': ['ALBATROSS', COL.gold], '-2': ['EAGLE', COL.gold], '-1': ['BIRDIE', COL.grn], 0: ['PAR', COL.cyan], 1: ['BOGEY', COL.ora], 2: ['DOUBLE BOGEY', COL.ora], 3: ['TRIPLE BOGEY', COL.red] };
  self.scoreName = (o) => (o.pickedUp ? ['PICKED UP', COL.red] : o.ace ? ['HOLE IN ONE', COL.gold] : NAMES[clamp(o.overPar, -3, 3)]);
  /** What is thrown when the ball drops: pieces of paper, rockets, and the least time between two rockets. With CALM MOTION half the paper and at most two rockets, well apart. */
  self.party = (o, calm) => {
    const good = o.overPar <= -1 || o.ace, paper = o.overPar <= 0 ? (good ? 70 : 34) : 0, up = o.ace ? 9 : o.overPar <= -2 ? 6 : good ? 3 : 0;
    return calm ? { paper: paper >> 1, rockets: Math.min(2, up), gap: 0.8, sparks: 13 } : { paper, rockets: up, gap: 0.35, sparks: 26 };
  };
  function finale(o) {
    const [text, color] = self.scoreName(o), { pin } = self.hole, good = o.overPar <= -1 || o.ace, party = self.party(o, st.settings.calm); self.word = { text, sub: o.longPutt > 6 ? `from ${feet(o.longPutt)}` : '', color, t: 0 };
    if (self.view) self.view.cheer = o.overPar <= 0 ? 1 : 0.4; play('claps', { volume: good ? 1 : o.overPar === 0 ? 0.7 : 0.3, delay: 0.15 }); if (o.overPar <= 0) play(o.overPar <= -2 || o.ace ? 'great' : good ? 'great' : 'good', { delay: 0.3 });
    if (party.paper) confetti(pin.x, pin.y, pin.z + 0.4, party.paper); rockets = party.rockets; rocketGap = party.gap; sparks = party.sparks; rocketAt = self.clock + 0.5;
  }

  // ── bits that fly: turf, sand, water, paper ──────────────────────────────────────────────
  function bit(x, y, z, vx, vy, vz, life, size, color, float = 0) { if (bits.length < 260) bits.push({ x, y, z, vx, vy, vz, life, max: life, size, color, float, turn: Math.random() * 6 }); }
  function spray(color, x, y, n, up, z = null, round = false) {
    const h = z === null ? self.hole.heightAt(x, y) : z; if (st.settings.calm) n = n >> 1;
    for (let i = 0; i < n; i++) { const a = round ? Math.random() * 6.28 : heading + (Math.random() - 0.5) * 1.5, v = up * (0.2 + Math.random() * 0.6); bit(x, y, h + 0.05, Math.sin(a) * v, Math.cos(a) * v, up * (0.4 + Math.random() * 0.7), 0.5 + Math.random() * 0.6, 0.05 + Math.random() * 0.09, color); }
  }
  const PAPER = ['#ffeb3b', '#ff6eb4', '#4fc3f7', '#4ade80', '#ffffff', '#ffd700'];
  function confetti(x, y, z, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 1 + Math.random() * 3; bit(x, y, z, Math.sin(a) * v, Math.cos(a) * v, 4 + Math.random() * 6, 1.6 + Math.random() * 1.6, 0.07 + Math.random() * 0.08, PAPER[i % 6], 1); } }
  function rocket() {
    const { pin } = self.hole, a = heading + (Math.random() - 0.5) * 1.1, far = 16 + Math.random() * 16, x = pin.x + Math.sin(a) * far, y = pin.y + Math.cos(a) * far, z = pin.z + 10 + Math.random() * 7, color = PAPER[Math.floor(Math.random() * 6)];
    for (let i = 0; i < sparks; i++) { const u = Math.random() * 6.28, w = Math.random() * 2 - 1, v = 6 + Math.random() * 1.5, r = Math.sqrt(1 - w * w); bit(x, y, z, Math.sin(u) * r * v, Math.cos(u) * r * v, w * v, 1 + Math.random() * 0.5, 0.22, i % 4 ? color : '#fff', 0.5); }
    play('thud', { volume: 0.5, rate: 0.7 });
  }
  function moveBits(dt) {
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i]; b.life -= dt; if (b.life <= 0) { bits[i] = bits[bits.length - 1]; bits.pop(); continue; }
      if (b.float) { const k = Math.exp(-dt * 2.2 * b.float); b.vx *= k; b.vy *= k; b.vz = Math.max(-1.6, b.vz - 9 * dt * (b.float < 1 ? 0.35 : 1)); b.x += Math.sin(self.clock * 5 + b.turn) * dt * 0.6; } else b.vz -= 9.8 * dt;
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.turn += dt * 6;
    }
  }

  // ── the camera ───────────────────────────────────────────────────────────────────────────
  const cam = { x: 0, y: -7, z: 4, yaw: 0, pitch: -0.15, fov: 0.8, span: 100, back: 8 }, goal = { ...cam };
  const ground = (x, y) => self.hole.heightAt(x, y);
  function behind(x, y, z, yaw, dist, up, pitch, span) {
    goal.x = x - Math.sin(yaw) * dist; goal.y = y - Math.cos(yaw) * dist; goal.z = Math.max(z + up, ground(goal.x, goal.y) + Math.min(up, 2.4)); goal.yaw = yaw; goal.pitch = pitch; goal.span = span; goal.back = dist;
  }
  function atTheBall() {
    const r = self.round, b = r.ball, z = ground(b.x, b.y);
    if (r.putting) behind(b.x, b.y, z, r.aim, 4.5, 1.9, -0.17, clamp(r.toPin * 1.9, 8, 60)); else behind(b.x, b.y, z, r.aim, 8.4, 3.9, -0.15, clamp(Math.hypot(r.goal.x - b.x, r.goal.y - b.y) * 1.3, 45, 300));
  }
  /** Along the hole from the flag back to the tee. k: 0 … 1 */
  function flyOver(k) {
    const { hole, round } = self, e = smooth(k), s = lerp(hole.metres - 45, -8.4, e), p = hole.along(s), low = smooth((e - 0.7) / 0.3); let turn = round.aim - hole.headingAt(p.y); turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    Object.assign(goal, { x: p.x, y: p.y, z: ground(p.x, p.y) + lerp(26, 3.9, low), yaw: hole.headingAt(p.y) + turn * low, pitch: lerp(-0.27, -0.15, low), span: lerp(170, 120, low), back: lerp(60, 8.4, low) });
  }
  function moveCamera(dt) {
    const r = self.round; let pace = 7;
    if (self.look) { flyOver(self.look.t / self.look.life); Object.assign(cam, goal); return; }
    if (r.phase === 'flight') {
      const f = r.fly, p = r.where(), i = Math.min(f.i + 8, f.frames) * 4, dx = f.path[i] - p.x, dy = f.path[i + 1] - p.y; eye = { x: p.x, y: p.y, z: p.z };
      if (f.club.putter) { behind(p.x, p.y, p.z, r.aim, 4.2, 1.8, -0.19, goal.span); pace = 2.4; }
      else {
        if (Math.abs(dx) + Math.abs(dy) > 0.3) heading = Math.atan2(dx, dy); const u = smooth((self.since - 0.4) / 1.2), flat = Math.hypot(p.x - cam.x, p.y - cam.y);
        behind(p.x, p.y, p.z, heading, lerp(9, p.rolling ? 9 : 16, u), lerp(4, p.rolling ? 3.8 : 7, u), 0, lerp(goal.span, 90, 0.02)); goal.pitch = clamp(Math.atan2(p.z - cam.z, Math.max(2, flat)) + 0.13, -0.36, 0.3); pace = lerp(0.7, 4.6, u);
      }
    } else if (r.phase === 'rest' || r.phase === 'over') {
      const { pin } = self.hole, e = r.over ? pin : eye || r.ball, d = Math.hypot(pin.x - e.x, pin.y - e.y), yaw = r.over ? heading + (self.stage === 'result' ? self.since * 0.05 : 0) : d > 2 ? Math.atan2(pin.x - e.x, pin.y - e.y) : r.aim;
      behind(e.x, e.y, ground(e.x, e.y), yaw, r.over ? 6.5 : 7.5, r.over ? 2.5 : 3.2, -0.22, r.over ? 14 : clamp(d * 1.8, 14, 90)); pace = 2.6;
    } else atTheBall();
    const k = 1 - Math.exp(-pace * dt); let d = goal.yaw - cam.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); cam.yaw += d * k;
    for (const n of ['x', 'y', 'z', 'pitch', 'span', 'back']) cam[n] += (goal[n] - cam[n]) * k;
    const low = ground(cam.x, cam.y) + 1.1; if (cam.z < low) cam.z = low;
  }
  /** Behind the ball: a short way the camera moves, a long one is a cut. */
  function toTheBall(cut = false) {
    if (!self.round) return; atTheBall(); if (cut || Math.hypot(goal.x - cam.x, goal.y - cam.y) > 30) { Object.assign(cam, goal); fade = 0.9; }
    if (self.view && self.view.focus) self.view.focus(self.round.ball.x, self.round.ball.y, self.round.aim);
  }

  // ── every frame ──────────────────────────────────────────────────────────────────────────
  self.update = (dt) => {
    self.clock += dt; stamp = performance.now(); fade = Math.max(0, fade - dt * 4); shake = st.settings.calm ? 0 : shake * Math.exp(-dt * 9);
    if (self.stage === 'card' && self.step < READY) { if (drawn) { drawn = false; make(); } return; }
    const r = self.round; if (!r || !self.view) return;
    if (self.view.lost && !self.view.flat) { self.view = GolfFlat.create(); self.view.show(self.hole); }                       // the graphics card gave up: go on from above
    self.view.cheer = Math.max(0, self.view.cheer - dt * 0.3); moveBits(dt); self.since += dt;
    for (const name of ['toast', 'word', 'verdict']) { const t = self[name]; if (t && (t.t += dt) > (t.life || 2.4)) self[name] = null; }
    if (rockets > 0 && self.clock > rocketAt) { rockets--; rocketAt = self.clock + rocketGap + Math.random() * 0.4; rocket(); }
    if (st.screen === 'playing' && !self.held) {
      if (self.look && (self.look.t += dt) >= self.look.life) { self.look = null; if (self.stage === 'play') toTheBall(); }
      if (self.stage === 'play' && !self.look) {
        steer(dt); const before = r.phase, late = Math.min(ahead, dt); ahead -= late; r.update(dt - late);
        if (before === 'flight' && r.phase === 'rest') settled();
        if (before === 'rest' && r.phase === 'ready') toTheBall();
        if (r.phase === 'flight') { const f = r.fly; if (!f.club.putter && r.airLeft > 0.2 && Math.random() < dt * 30) { const p = r.where(); bit(p.x, p.y, p.z, 0, 0, 0, 0.5, 0.12, 'rgba(255,255,255,.7)', 0.2); } maybeReview(); }
        if (r.phase === 'over') { self.stage = 'result'; self.since = 0; self.word = null; }
      }
      tune(dt);
    }
    moveCamera(dt);
  };
  /** The ball lies still: remember it, and once it is in, settle the bill. */
  function settled() {
    const r = self.round;
    if (r.over) { self.result = finishHole(r.over, self.rival); self.result.golf = r.over; return; }
    st.golf.keep = r.keep(); st.golf.lift = st.golf.drift = 0; saveRun();
  }
  /** Now and then, once a hole at most, the ball has to wait in mid-air while somebody reviews it. */
  function maybeReview() {
    const r = self.round, f = r.fly, g = st.golf; if (st.settings.skipGames || f.asked || f.club.putter || f.fast || g.review || !st.totalHolesCleared || self.since < 0.9 || r.airLeft > 0.6 || r.airLeft < 0.3) return;
    f.asked = true; if (Math.random() < 0.05 + getWorld().difficulty * 0.045) { g.review = true; startReview(); }
  }
  /** Slow machine: fewer pixels. If that does not help, it is not the pixels: put them back. */
  let ticks = 0, mean = 0.016, was = 0;
  function tune(dt) {
    mean += (dt - mean) * 0.04; if (++ticks < 100 || self.view.flat) return; ticks = 0;
    if (was) { if (mean > was * 0.92) { self.scale = self.view.scale = self.view.scale / 0.75; ticks = -1e9; } was = 0; return; }
    if (mean > 0.026 && self.view.scale > 0.65) { was = mean; self.scale = self.view.scale = self.view.scale * 0.75; }
  }

  // ── the picture ──────────────────────────────────────────────────────────────────────────
  self.draw = () => {
    drawn = true;
    if (self.stage === 'offer' || self.step < READY || !self.view || !self.round) drawBackground();
    else {
      const { view } = self; Object.assign(view.camera, cam); if (shake > 0.2) { view.camera.yaw += (Math.random() - 0.5) * shake * 0.002; view.camera.pitch += (Math.random() - 0.5) * shake * 0.002; }
      if (view.render(W, H, self.clock)) X.drawImage(view.canvas, 0, 0, W, H); else drawBackground();
      field();
    }
    GolfHud.draw(self); UI.shut(); if (fade > 0.01) { X.fillStyle = `rgba(8,3,18,${Math.min(1, fade).toFixed(2)})`; X.fillRect(0, 0, W, H); }
  };
  /** The picture without the numbers, for the games that run in front of it. */
  self.backdrop = () => { if (self.step < READY || !self.view || !self.round) { drawBackground(); return; } Object.assign(self.view.camera, cam); if (self.view.render(W, H, self.clock)) X.drawImage(self.view.canvas, 0, 0, W, H); field(); };

  function field() {
    const { view, hole, round, stage } = self, { pin } = hole, lining = round.phase === 'ready' || round.phase === 'power' || round.phase === 'timing';
    if (stage === 'play' && lining && !self.look) { if (round.putting) downhill(round); line(round); }
    otherBall(); const p = round.where(), ball = !(round.over && !round.over.pickedUp) && !(round.phase === 'flight' && round.fly.shot.holed && round.fly.i >= round.fly.frames);
    if (round.phase === 'flight') trail(round.fly);
    const f = view.project(pin.x, pin.y, pin.z, Q), farther = f && ball && view.project(p.x, p.y, p.z, P) && P.d > f.d; if (farther) drawBall(p, '#fff');
    if (f && f.k > 0.25) { X.globalAlpha = view.hidden(pin.x, pin.y, pin.z + 1.5) ? 0.45 : 1; if (f.k > 5) { X.fillStyle = 'rgba(10,20,10,.75)'; X.beginPath(); X.ellipse(f.x, f.y, f.k * 0.11, f.k * 0.11 * tiltOf(f), 0, 0, 7); X.fill(); } GolfArt.flag(X, f.x, f.y, Math.max(16, f.k * 2.4), self.clock); X.globalAlpha = 1; }
    if (!self.look) man(round); if (ball && !farther) drawBall(p, '#fff'); drawBits();
  }
  const tiltOf = (at) => clamp((cam.z - ground(cam.x, cam.y)) / Math.max(1, at.d), 0.08, 1);

  /** What runs downhill on the green between the ball and the hole, and around it: an arrow every step, where it is and which way it falls. Worked out once for every putt. */
  const FALLS = [[0.017, '255,255,255'], [0.03, '255,190,90'], [9, '255,96,64']]; let falls = { list: [] };
  function fallsOf(hole, ball) {
    const { pin } = hole, far = Math.hypot(pin.x - ball.x, pin.y - ball.y), r = clamp(far * 0.7 + 2.4, 4, 15), step = clamp(r / 5.5, 0.9, 2.3), cx = (pin.x + ball.x) / 2, cy = (pin.y + ball.y) / 2, n = Math.ceil(r / step / 0.9), s = {}, list = [];
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const x = cx + (i + (j & 1) / 2) * step, y = cy + j * step * 0.9; if (Math.hypot(x - cx, y - cy) > r || hole.surfaceAt(x, y) !== 'green') continue; hole.slopeAt(x, y, s); const steep = Math.hypot(s.x, s.y); if (steep < 0.006) continue;
      list.push({ x, y, dx: -s.x / steep, dy: -s.y / steep, steep, color: FALLS.find(f => steep < f[0])[1], at: Math.abs(i * 0.37 + j * 0.61) % 1 });
    }
    return { hole, x: ball.x, y: ball.y, step, list };
  }
  /** The slope of the green, seen where the ball will roll: arrows run downhill, faster and redder where it is steeper. With CALM MOTION they stand still. */
  function downhill({ ball }) {
    const { hole, view } = self; if (falls.hole !== hole || falls.x !== ball.x || falls.y !== ball.y) falls = fallsOf(hole, ball); const calm = st.settings.calm; X.lineCap = X.lineJoin = 'round';
    for (const f of falls.list) {
      const { dx, dy, steep } = f, u = calm ? 0.5 : (self.clock * (0.25 + steep * 14) + f.at) % 1, by = (u - 0.5) * falls.step * 0.7, long = clamp(steep * 13, 0.16, 0.4) * falls.step, barb = long * 0.62, x = f.x + dx * (by + long), y = f.y + dy * (by + long), tx = x - dx * long * 2, ty = y - dy * long * 2, h = ground(x, y) + 0.02;
      if (!view.project(tx, ty, ground(tx, ty) + 0.02, P)) continue; const ax = P.x, ay = P.y; if (!view.project(x - dx * barb - dy * barb * 0.7, y - dy * barb + dx * barb * 0.7, h, P)) continue; const lx = P.x, ly = P.y; if (!view.project(x - dx * barb + dy * barb * 0.7, y - dy * barb - dx * barb * 0.7, h, P)) continue; const rx = P.x, ry = P.y; if (!view.project(x, y, h, P)) continue;
      const k = calm ? 0.9 : Math.sin(u * Math.PI) * 0.95, w = clamp(P.k * 0.02, 1.3, 3.2); X.beginPath(); X.moveTo(ax, ay); X.lineTo(P.x, P.y); X.moveTo(lx, ly); X.lineTo(P.x, P.y); X.lineTo(rx, ry); X.strokeStyle = `rgba(10,6,24,${(k * 0.5).toFixed(2)})`; X.lineWidth = w + 2; X.stroke(); X.strokeStyle = `rgba(${f.color},${k.toFixed(2)})`; X.lineWidth = w; X.stroke();
    }
  }
  /** The dotted line: where a clean hit goes in still air, and the ring where it comes down. What stands in the way has a red ring. */
  function line(r) {
    const { path, land, end, tree } = r.plan, { view } = self, gap = r.putting ? Math.max(0.35, r.toPin / 26) : Math.max(5, r.toPin / 30), shift = self.clock * 1.4 % 1 * gap; let last = 0, sum = 0, x = path[0], y = path[1];
    for (let i = 4; i < path.length; i += 4) {
      sum += Math.hypot(path[i] - x, path[i + 1] - y); x = path[i]; y = path[i + 1]; if (sum - shift < last + gap || sum < gap * 0.6) continue; last += gap; const h = ground(x, y) + 0.04;
      if (!view.project(x, y, h, P) || view.hidden(x, y, h + 0.15)) continue; const s = clamp(P.k * (r.putting ? 0.035 : 0.16), 1.3, 4.5), roll = path[i + 3];
      X.fillStyle = 'rgba(10,6,24,.55)'; X.beginPath(); X.ellipse(P.x, P.y + 1, s + 1.2, (s + 1.2) * 0.7, 0, 0, 7); X.fill(); X.fillStyle = roll && !r.putting ? '#9fe8ff' : '#fff36b'; X.beginPath(); X.ellipse(P.x, P.y, s, s * 0.7, 0, 0, 7); X.fill();
    }
    if (land && view.project(land.x, land.y, ground(land.x, land.y), P)) { const w = Math.max(7, P.k * 3), h = Math.max(2.5, w * tiltOf(P)); X.lineWidth = 4; X.strokeStyle = 'rgba(10,6,24,.5)'; X.beginPath(); X.ellipse(P.x, P.y, w, h, 0, 0, 7); X.stroke(); X.lineWidth = 2; X.strokeStyle = '#fff36b'; X.stroke(); }
    if (tree && view.project(tree.x, tree.y, tree.z, P)) { const s = clamp(P.k * 0.9, 9, 20); X.lineCap = 'round'; for (const [w, color] of [[6, 'rgba(10,6,24,.6)'], [3, '#ff4b55']]) { X.lineWidth = w; X.strokeStyle = color; X.beginPath(); X.arc(P.x, P.y, s, 0, 7); X.moveTo(P.x - s * 0.7, P.y - s * 0.7); X.lineTo(P.x + s * 0.7, P.y + s * 0.7); X.stroke(); } }
    if (r.putting || wordsUp() || !view.project(end.x, end.y, ground(end.x, end.y), P)) return;
    const low = self.noted || 0, at = large() ? Math.max(P.y + 20, low && low + 14) : P.y - 24 < low ? Math.max(P.y + 14, low + 12) : P.y - 12; small(yards(Math.hypot(end.x - r.ball.x, end.y - r.ball.y)), P.x + 14, at, sized(18), '#fff36b', 'left', true);      // over the ring, and in large letters under it, but never behind a hint
  }
  function otherBall() {
    const { rival, round, view } = self; if (!rival || !rival.spots) return; const n = Math.min(round.shots.length, rival.spots.length); if (!n || self.look) return; const s = rival.spots[n - 1]; if (s.lie === 'cup') return;
    const z = ground(s.to.x, s.to.y); if (!view.project(s.to.x, s.to.y, z, P) || P.d < 2.5) return; const size = Math.max(2.4, P.k * 0.05);
    X.fillStyle = 'rgba(0,0,0,.35)'; X.beginPath(); X.ellipse(P.x + 1, P.y, size * 1.2, size * 0.5, 0, 0, 7); X.fill(); X.fillStyle = '#ff4b55'; X.beginPath(); X.arc(P.x, P.y - size, size, 0, 7); X.fill(); if (P.d < 90 && !wordsUp()) small(rival.short, P.x, P.y - size * 2 - sized(11), sized(15), '#ff9aa0', 'center', true);
  }
  function drawBall(p, color) {
    const { view, round } = self, low = ground(p.x, p.y); if (!view.project(p.x, p.y, low, P)) return; const s = Math.max(1.6, P.k * 0.05), up = p.z - low;
    X.fillStyle = `rgba(0,0,0,${clamp(0.42 - up * 0.012, 0.12, 0.42).toFixed(2)})`; X.beginPath(); X.ellipse(P.x + s * 0.5, P.y, s * 1.35, Math.max(1, s * 1.35 * Math.max(0.3, tiltOf(P))), 0, 0, 7); X.fill();
    if (!view.project(p.x, p.y, p.z, P)) return; const b = Math.max(2.6, P.k * 0.05);
    X.fillStyle = '#1b1030'; X.beginPath(); X.arc(P.x, P.y - b, b + 1, 0, 7); X.fill(); X.fillStyle = color; X.beginPath(); X.arc(P.x, P.y - b, b, 0, 7); X.fill(); if (b > 4) { X.fillStyle = 'rgba(120,130,170,.45)'; X.beginPath(); X.arc(P.x + b * 0.25, P.y - b * 0.75, b * 0.62, 0, 7); X.fill(); X.fillStyle = '#fff'; X.beginPath(); X.arc(P.x - b * 0.25, P.y - b * 1.25, b * 0.45, 0, 7); X.fill(); }
    if (round.phase === 'flight' && up > 3 && P.k < 60) { X.strokeStyle = 'rgba(255,255,255,.65)'; X.lineWidth = 1.5; X.beginPath(); X.arc(P.x, P.y - b, b + 6, 0, 7); X.stroke(); }
  }
  /** The last stretch the ball has flown. */
  function trail(f) {
    const { view } = self, { path } = f, color = f.word === 'perfect' ? '255,221,87' : f.word === 'good' ? '160,255,190' : '255,255,255', from = Math.max(0, f.i - (f.club.putter ? 26 : 54)); let old = null; X.lineCap = 'round';
    for (let i = from; i <= f.i; i += 3) { const at = Math.min(i, f.frames) * 4, q = view.project(path[at], path[at + 1], path[at + 2] + 0.03); if (q && old) { const k = (i - from) / Math.max(1, f.i - from); X.strokeStyle = `rgba(${color},${(k * 0.75).toFixed(2)})`; X.lineWidth = Math.max(1, Math.min(9, q.k * 0.08) * k + 0.6); X.beginPath(); X.moveTo(old.x, old.y - 2); X.lineTo(q.x, q.y - 2); X.stroke(); } old = q; }
  }
  /** The point of the downswing that looks like this point of the backswing. */
  const downFrom = (k) => (k > 0.72 ? (1 - k) / 0.28 * 0.3 : k > 0.3 ? 0.3 + (0.72 - k) / 0.42 * 0.32 : 0.62 + (0.3 - k) / 0.3 * 0.38);
  function man(r) {
    if (r.phase === 'rest' || r.phase === 'over') return; const { view } = self, f = r.phase === 'flight' ? r.fly : null, b = f ? f.from : r.ball, aim = f ? f.spec.aim : r.spec(1).aim, putt = f ? !!f.club.putter : r.putting, off = putt ? 0.8 : 0.9;
    const x = b.x - Math.cos(aim) * off - Math.sin(aim) * 0.1, y = b.y + Math.sin(aim) * off - Math.cos(aim) * 0.1; if (!view.project(x, y, ground(b.x, b.y), P) || P.k > 330) return; let line = putt ? 'putt' : 'swing', k = 0, bob = 0;
    if (r.phase === 'ready') { bob = 0.5 + 0.5 * Math.sin(self.clock * 2.4); k = putt ? 0.04 * bob : 0.02 * bob; }
    else if (r.phase === 'power') k = clamp(r.pos / METER.top, 0, 1);
    else if (r.phase === 'timing') { const k0 = clamp(r.power / METER.top, 0, 1), t = Math.pow(clamp(1 - r.pos / Math.max(0.05, r.power), 0, 1), 2.2); line = putt ? 'stroke' : 'strike'; const from = putt ? 0.6 * (1 - k0) : downFrom(k0); k = lerp(from, putt ? 0.6 : 1, t); }
    else { line = putt ? 'stroke' : 'follow'; k = putt ? 0.6 + 0.4 * Math.min(1, self.since / 0.3) : Math.min(1, self.since / 0.7); }
    const id = st.roster[0], who = ARCHETYPE_STATS[id], [skin, hair] = LOOKS[id] || LOOKS.default; GolfArt.golfer(X, P.x, P.y, P.k * 1.85, { color: who ? who.color : '#8a93a8', accent: who ? who.accent : '#dfe6f2', skin, hair }, line, k, bob);
  }
  function drawBits() {
    const { view } = self;
    for (const b of bits) { if (!view.project(b.x, b.y, b.z, P)) continue; const s = clamp(P.k * b.size, 1, 9); X.globalAlpha = clamp(b.life / b.max * 1.6, 0, 1); X.fillStyle = b.color; if (b.float === 1) X.fillRect(P.x - s / 2, P.y - s * Math.abs(Math.sin(b.turn)) / 2, s, s * Math.abs(Math.sin(b.turn)) + 0.6); else X.fillRect(P.x - s / 2, P.y - s / 2, s, s); }
    X.globalAlpha = 1;
  }

  // ── presses ──────────────────────────────────────────────────────────────────────────────
  /** The marker keeps moving between two frames: bring it up to the moment of the press. */
  function catchUp() { const late = clamp((performance.now() - stamp) / 1000, 0, 0.05); if (late > 0.002) { self.round.update(late); ahead += late; stamp += late * 1000; } }
  /** The one button. */
  self.press = () => {
    if (self.stage === 'card') { self.go(); return; } if (self.stage === 'result') { self.next(); return; } if (self.stage !== 'play' || self.held) return;
    if (self.look) { self.look = null; toTheBall(); return; } const r = self.round; if (r.phase === 'power' || r.phase === 'timing') catchUp(); r.press(); if (r.phase === 'rest' && !r.over) r.wait = Math.min(r.wait, 0.05);
  };
  /** HOLD TO SWING: whoever has just started the swing keeps it going. by: a key, the mouse ('pointer') or one finger of several. */
  const keepUp = (by) => { const r = self.round; if (r && r.mods.hold && r.phase === 'power') holding = by; };
  /** Letting go of it stops the swing, and the ball is hit. Let go at once, it was only a touch: the swing is taken back and costs nothing. */
  function release(by) {
    if (!holding || by !== holding) return; holding = ''; const r = self.round; if (!r || r.phase !== 'power') return; catchUp(); if (r.phase !== 'power') return;
    if (r.pos < Math.min(0.15, r.plan.power / 2) || !r.press()) { r.cancel(); say('HOLD IT LONGER', 'Let go at the yellow mark', COL.white, 1.6); }
  }
  self.club = (by) => { const r = self.round; if (self.stage === 'play' && !self.look && r.change(by)) { play('tick'); return true; } return false; };
  /** Ask for a shape: a draw or a fade, low or high (GolfRound's form). Not on the first hole of all, where the pad is not there either. */
  self.form = (bend, loft) => { const r = self.round; if (self.stage === 'play' && st.totalHolesCleared && !self.look && r.form(bend, loft)) { play('tick', { rate: 1.1 + loft * 0.25 }); return true; } return false; };
  /** Start turning (−1 left, +1 right); 0 stops. */
  self.turn = (dir) => { if (dir && self.stage === 'play' && self.round.phase === 'ready' && !turning) { self.round.turn(dir * (self.round.putting ? 0.25 : 0.5)); turned = 0; } turning = dir; };
  function steer(dt) {
    const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0) || turning; if (!dir || self.round.phase !== 'ready') { turned = 0; return; }
    turned += dt; if (turned > 0.18) self.round.turn(dir * dt * (self.round.putting ? 0.3 : 1) * Math.min(36, 5 + (turned - 0.18) * 38));
  }
  self.fly = () => { if (self.stage !== 'play' || self.round.phase !== 'ready') return; if (self.look) { self.look = null; toTheBall(); } else self.look = { t: 0, life: 6 }; };

  self.down = (mx, my, touch = false, by = 'pointer') => {
    self.touch = touch; const r = self.round;
    if (self.stage === 'play' && !self.held && r && (r.phase === 'power' || r.phase === 'timing')) { if (!holding) self.press(); return; }           // in the middle of a swing every spot is the button, unless it is held: then only letting go counts
    if (UI.click(mx, my)) { keepUp(by); return; } const g = self.guard; if (g && !self.panel && mx >= g.x && mx <= g.x + g.w && my >= g.y && my <= g.y + g.h) return; if (self.held || self.stage !== 'play' || !r) return;
    if (self.look || r.phase === 'flight' || r.phase === 'rest') self.press(); else if (r.phase === 'ready' && my > 44 && my < 486) grab = { x: mx, from: mx, y: my, at: self.clock, far: 0 };
  };
  self.drag = (mx, my) => {
    if (!grab || !self.round || self.round.phase !== 'ready') { grab = null; return; } const dx = mx - grab.x; grab.far = Math.max(grab.far, Math.abs(mx - grab.from), Math.abs(my - grab.y)); if (grab.far > 6) { self.round.turn(dx * (self.round.putting ? 0.035 : 0.09)); grab.x = mx; }
  };
  self.up = (mx, my, by = 'pointer') => {
    release(by); turning = 0; const g = grab; grab = null; if (!g || g.far > 6 || self.clock - g.at > 0.45 || !self.round || self.round.phase !== 'ready' || self.look) return;
    const p = self.view.ground(mx, my); if (p && Math.hypot(p.x - self.round.ball.x, p.y - self.round.ball.y) > 1.5) { self.round.aimAt(p.x, p.y); play('tick', { rate: 1.4 }); }
  };
  self.wheel = (by) => self.club(by > 0 ? 1 : -1);
  /** → true when the key was for the golf. */
  self.key = (key, repeat = false) => {
    const k = key.length === 1 ? key.toLowerCase() : key, r = self.round, playing = self.stage === 'play' && !self.held;
    if (playing && (r.phase === 'power' || r.phase === 'timing') && k !== 'Escape') { if (!repeat && !holding && (k === ' ' || k === 'Enter')) self.press(); return true; }        // in a swing there is only the one button
    if (k === 'Escape') { if (repeat) return true; if (self.panel) { self.panel = ''; playClick(); } else if (playing && self.look) self.fly(); else if (!(playing && r.cancel())) pauseGame(); return true; }
    if (playing) {
      const side = k === 'ArrowLeft' || k === 'a' ? 'left' : k === 'ArrowRight' || k === 'd' ? 'right' : '';
      if (side) { if (!repeat && !keys[side]) { keys[side] = true; self.round.turn((side === 'left' ? -1 : 1) * (r.putting ? 0.25 : 0.5)); turned = 0; } return true; }
      if (k === 'ArrowUp' || k === 'w') { self.club(-1); return true; } if (k === 'ArrowDown' || k === 's') { self.club(1); return true; }
      if (k === 'q' || k === 'e') { if (!repeat) self.form(r.shape.bend + (k === 'e' ? 1 : -1), r.shape.loft); return true; } if (k === 'r' || k === 'f') { if (!repeat) self.form(r.shape.bend, r.shape.loft + (k === 'r' ? 1 : -1)); return true; }
      if (k >= '1' && k <= '8' && k.length === 1) { if (!GolfRound.onGreen(self.hole, r.ball)) self.club(+k - 1 - r.clubNo); return true; }
    }
    if (repeat) return k === ' ' || k === 'Enter'; if (playing && (k === ' ' || k === 'Enter')) { self.press(); keepUp(k); return true; } return UI.key(k);
  };
  self.keyUp = (key) => { const k = key.length === 1 ? key.toLowerCase() : key; release(k); if (k === 'ArrowLeft' || k === 'a') keys.left = false; if (k === 'ArrowRight' || k === 'd') keys.right = false; };
  /** Nothing is pressed any more, because the window lost the keyboard or a finger was taken away: a swing that was being held is not hit, it is taken back. by: the one finger that is gone; a swing that another one holds goes on. */
  self.letGo = (by) => { if (by && holding && by !== holding) return; keys.left = keys.right = false; turning = 0; grab = null; if (holding) { holding = ''; if (self.round) self.round.cancel(); } };

  Object.assign(self, { say, feet, yards, READY, MPH, cam });
  return self;
})();

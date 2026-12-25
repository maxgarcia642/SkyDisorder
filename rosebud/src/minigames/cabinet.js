/**
 * SkyDisorder — What all nine cabinets share: the clock, keys and pointer, the points, the sparks, and how a game ends.
 *
 * A game is a function that gets its cabinet g and returns { step(dt), draw(), status() } and, as far as it needs them,
 * key(name), tap(x, y), lift(x, y), hover(x, y). Its screen is 310 × 210 with 0,0 at the top left; the cabinet keeps the top 20.
 * Everything moves in units a second, so a game plays the same at 60 and at 144 pictures a second.
 */
const CAB = { W: 310, H: 210, TOP: 20 };
const CAB_KEYS = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down', ' ': 'go', Enter: 'go' };
const CAB_SOUNDS = {
  wall: [300, 0.03, 'square', 0.025], hit: [520, 0.05, 'square', 0.04], good: [880, 0.08, 'triangle', 0.06], bad: [150, 0.16, 'sawtooth', 0.05],
  tick: [660, 0.03, 'square', 0.03], flap: [420, 0.05, 'triangle', 0.05], land: [210, 0.06, 'square', 0.04], win: [1046, 0.18, 'triangle', 0.06],
};

/** How hard the cabinets are (SETTINGS, MINI-GAMES). pace: how fast everything moves; worth: how much a point counts. What else a game makes easier or harder it asks for with g.pick(). */
const LEVELS = { easy: { pace: 0.78, worth: 1.4 }, normal: { pace: 1, worth: 1 }, hard: { pace: 1.2, worth: 0.8 } };
/** Under which name a best score is kept: every level has its own. */
const bestKey = (id) => (st.settings.level === 'normal' ? id : `${id}:${st.settings.level}`);

/**
 * most: how many seconds it lasts at most. par(seconds): what an ordinary player gets in that time; it counts 65 of 100, and
 * 50 pass, so a short game can be won as well as a long one. how: how it is played, shown until it starts.
 * ctx: { variant, worldId, seconds, level }.
 */
function openCabinet(ctx, { id, most, par, how }, make) {
  const level = [ctx.level, st.settings.level, 'normal'].find(name => Object.hasOwn(LEVELS, name)), seconds = Math.min(most, ctx.seconds || most), worth = 65 / par(seconds) * LEVELS[level].worth, later = ((ctx.worldId || 1) - 1) * 0.045, sparks = [], words = [];
  const g = {
    id, seconds, worth, level, how, left: seconds, wait: 1.4, raw: 0, over: null, kick: 0, held: {}, aim: null, clock: '',
    later, pace: (1 + later) * LEVELS[level].pace,                              // later worlds are a little faster
    skin: MINIGAME_VARIANTS_CONFIG[ctx.variant] || {},

    // ── for the game ──
    /** One of three, by how hard it is to be. */
    pick: (easy, normal, hard) => (level === 'easy' ? easy : level === 'hard' ? hard : normal),
    /** In the game's own points, see par. The word that floats up is what the player counts: 1,000 are full marks, 500 pass. */
    add(points, x, y) { const n = points * worth; g.raw = Math.max(0, g.raw + n); if (x !== undefined) g.word(`${n < 0 ? '−' : '+'}${Math.round(Math.abs(n) * 10)}`, x, y, n < 0 ? '#ff8f86' : '#8df0b0'); },
    word(text, x, y, color = '#fff') { words.push({ text, x: clamp(x, 20, CAB.W - 20), y, color, t: 0 }); if (words.length > 8) words.shift(); },
    spark(x, y, color, n = 8, speed = 90) { if (st.settings.calm) n >>= 1; while (n-- > 0 && sparks.length < 90) { const a = rand(0, 6.283), v = rand(0.3, 1) * speed; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, t: rand(0.25, 0.6), color }); } },
    shake(n) { if (!st.settings.calm) g.kick = Math.max(g.kick, n); },
    sound(name) { beep(...CAB_SOUNDS[name]); },
    end(text, good = true, bonus = 0) { if (g.over) return; g.raw += bonus; g.over = { text, color: good ? COL.grn : COL.ora, t: 0 }; g.sound(good ? 'win' : 'bad'); },

    // ── for whoever runs it ──
    update(dt) {
      for (let i = sparks.length - 1; i >= 0; i--) { const s = sparks[i]; if ((s.t -= dt) <= 0) sparks.splice(i, 1); else { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 260 * dt; } }
      for (let i = words.length - 1; i >= 0; i--) if ((words[i].t += dt) > 0.8) words.splice(i, 1);
      g.kick *= Math.exp(-dt * 9);
      if (g.over) { g.over.t += dt; return; }
      if (g.wait > 0) { g.wait -= dt; return; }
      g.left = Math.max(0, g.left - dt); game.step(dt); if (g.left <= 0) g.end('TIME', g.raw >= 50);
    },
    render() {
      X.save(); if (g.kick > 0.3) X.translate(rand(-g.kick, g.kick), rand(-g.kick, g.kick)); game.draw();
      for (const s of sparks) { X.globalAlpha = Math.min(1, s.t * 3); X.fillStyle = s.color; X.fillRect(s.x - 1.5, s.y - 1.5, 3, 3); }
      X.globalAlpha = 1; for (const w of words) small(w.text, w.x, w.y - w.t * 26, 16, w.color, 'center', true); X.restore();
      rect(0, 0, CAB.W, CAB.TOP, 'rgba(6,3,14,.8)'); small(game.status(), 6, 11, 14, '#fff'); small(g.clock.replace('{X}', Math.ceil(g.left)), CAB.W - 6, 11, 14, g.left <= 5 ? '#ff8f86' : COL.yel, 'right');
      if (g.over) { rect(0, 86, CAB.W, 50, 'rgba(6,3,14,.82)'); txt(g.over.text, CAB.W / 2, 111, Math.min(22, 270 / g.over.text.length) * (1 + Math.max(0, 0.18 - g.over.t) * 2), g.over.color); }
      else if (g.wait > 0) { rect(0, CAB.TOP, CAB.W, CAB.H - CAB.TOP, 'rgba(6,3,14,.7)'); txt('READY', CAB.W / 2, 84, 18, COL.yel); smallWrap(how, CAB.W / 2, 116, 18, 270, COL.pale, 'center', 3, 17); }
    },
    handleInput(evt) {
      if (evt.type === 'keydown' || evt.type === 'keyup') {
        const key = evt.key.length === 1 ? evt.key.toLowerCase() : evt.key, name = CAB_KEYS[key] || (/^[1-9]$/.test(key) ? key : ''); if (!name) return;
        if (evt.type === 'keyup') { g.held[name] = false; return; } if (evt.repeat) return; g.held[name] = true;
        if (g.over) return; if (g.wait > 0) { if (name === 'go') g.wait = 0; } else if (game.key) game.key(name); return;
      }
      const p = getMiniPointer(evt); if (!p) return; const inside = p.x > -4 && p.x < CAB.W + 4 && p.y > -4 && p.y < CAB.H + 4;
      if (evt.type === 'mousedown') { if (evt.button || !inside) return; g.aim = p; if (g.over) return; if (g.wait > 0) { g.wait = 0; return; } if (game.hover) game.hover(p.x, p.y); if (game.tap) game.tap(p.x, p.y); }
      else if (evt.type === 'mousemove') { g.aim = p; if (game.hover && !g.over) game.hover(p.x, p.y); }
      else if (evt.type === 'mouseup' && game.lift && !g.over && g.wait <= 0) game.lift(p.x, p.y);
    },
    letGo() { g.held = {}; },
    isDone: () => !!g.over && g.over.t > 0.9,
    getScore: () => Math.round(clamp(g.raw, 0, 100)),
    getPoints: () => Math.round(g.raw * 10),
    getPerformance: () => scoreToPerformance(clamp(g.raw, 0, 100)),
  };
  const game = make(g); return g;
}

/** A picture, as soon as it has arrived. → false while it has not */
function cabPicture(img, x, y, w, h) { if (!img.complete || !img.naturalWidth) return false; X.drawImage(img, x, y, w, h); return true; }
